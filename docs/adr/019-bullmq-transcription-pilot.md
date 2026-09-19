# ADR-019 — Redis + BullMQ: piloto de fila real na transcrição de áudio

**Status:** aceito

## Contexto

Pedido explícito do usuário para avançar em Redis (V0.5, SKILL.md §42). Redis sozinho não é uma feature — é infraestrutura para algo. Decisão de escopo tomada com o usuário antes de implementar:

- **Para quê:** base para fila real (BullMQ), não só armazenamento de rate limiting distribuído (a outra opção considerada).
- **Onde fica o resultado do job:** em memória, no mesmo processo — não armazenamento externo (S3/Minio), que é outro item do roadmap, ainda em aberto.
- **Rollout:** piloto em um único endpoint (`POST /api/v1/audio/transcribe`, a operação mais lenta — até 300s) antes de replicar para os outros 6 endpoints marcados `@HeavyJob()` (ADR-013).

## Decisão

`POST /api/v1/audio/transcribe` muda de síncrono (retornava o texto direto) para assíncrono: responde `202` com `{ jobId }` na hora; o cliente consulta `GET /api/v1/audio/transcribe/:jobId` até `status` virar `"completed"` (com `text`) ou `"failed"` (com `message`).

`TranscriptionQueueService` (`modules/audio/`): fila BullMQ (`Queue`) + processador (`Worker`) no mesmo processo Nest — sem deploy separado de worker. `TranscriptionJobStore`: `Map` em memória com TTL (10 min), guarda status/resultado.

## Motivo

- **Fila e worker no mesmo processo**: mais simples que orquestrar um processo/container de worker separado, e ainda entrega o benefício real da fila (a requisição HTTP não fica presa por até 300s; o `concurrency` do worker substitui o `@HeavyJob()` síncrono só para este endpoint).
- **Resultado em memória, não em Redis**: Redis/BullMQ não são feitos para guardar o texto final como um blob genérico de longo prazo — o valor de retorno de um job BullMQ é para coisas pequenas. Um `Map` local (mesmo padrão já aceito no limitador de concorrência, ADR-013) resolve sem introduzir mais infraestrutura.
- **Dado do job é um caminho de arquivo, não o áudio em base64**: o áudio (até 50MB) vira um arquivo temporário (`os.tmpdir()` + `randomUUID()`, mesmo padrão do ADR-010/012) e só o *caminho* (poucos bytes) entra no job do BullMQ — evita inflar o Redis com blobs grandes codificados em base64. Só funciona porque fila e worker compartilham o mesmo disco (mesmo processo/máquina); workers em máquinas separadas exigiriam armazenamento compartilhado (mesmo problema do resultado).
- **`@Throttle()` dedicado no endpoint de status — achado testando o fluxo real, não só no papel**: o limite global de 60 req/60s (ADR-016) rejeitava (`429`) uma transcrição legítima que demorasse mais de ~90s, porque tanto o teste e2e quanto o frontend fazem polling periódico do status. Corrigido com um tier próprio (`limit: 300, ttl: 60_000`) só nesta rota — consultar o próprio job é uma leitura barata em memória, e o padrão de acesso esperado é polling frequente, não abuso.
- **`concurrency` do worker NÃO reaproveita `HEAVY_JOB_CONCURRENCY` (ADR-013) — segundo achado testando com o usuário, este mais sério**: o valor inicial (3, herdado do limitador síncrono) causou timeout real em produção (via Docker) — 2 transcrições simultâneas de fato rodaram ao mesmo tempo (`docker top` mostrou dois `whisper-cli` a 99% de CPU cada), e como cada `whisper-cli` já usa 4 threads sozinho por padrão, isso sobrecarregou os 4 núcleos da máquina o bastante para os jobs baterem no timeout de 300s. `HEAVY_JOB_CONCURRENCY=3` fazia sentido no limitador original (ADR-013) porque ali cada "slot" podia ser um tipo de operação diferente (OCR, PDF, vídeo, áudio) — na fila de transcrição, todo slot é a mesma operação multithreaded competindo consigo mesma. Corrigido com uma variável própria, `TRANSCRIPTION_QUEUE_CONCURRENCY`, padrão **1**.
- **Piloto em 1 endpoint, não nos 7**: prova o padrão (fila + worker + polling no frontend + resultado em memória) numa operação só antes de replicar — evita descobrir um problema de design (como os dois achados acima) depois de já ter migrado 7 endpoints. Confirmado na prática: os dois problemas só apareceram testando o fluxo de verdade com o usuário (um sob polling prolongado, outro sob carga real de CPU em produção), não em teoria nem nos testes automatizados isolados.

## Consequências

- **Resíduo já conhecido e aceito**: resultado não sobrevive a um restart do processo, não escala para múltiplas instâncias (mesmo trade-off do ADR-013). Fila em si (Redis) sobrevive a um restart do processo Nest — só o resultado em memória se perde; um job "completed" cujo resultado já foi coletado não é afetado.
- **Frontend muda de padrão**: `TranscribeAudioForm` ganha uma fase `"processing"` com polling (1.5s) via `useEffect` — primeiro componente do projeto a não ser puramente request/response.
- **Redis vira uma dependência de sistema nova**: documentada no README (pacote `redis-server` ou container avulso para dev local; serviço `redis` no `docker-compose.yml`, sem porta exposta ao host — só o backend precisa alcançar).
- **Próximo passo, se justificado**: replicar o padrão para os outros 6 endpoints `@HeavyJob()` (OCR, pdf/compress, pdf/to-image, extract-audio, convert-video, audio/convert) — cada um herdaria a mesma lição do `@Throttle()` dedicado no endpoint de status. Decisão de fazer isso (ou não) fica para quando houver necessidade real, mesmo critério do resto de V0.5.
