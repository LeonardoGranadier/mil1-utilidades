# ADR-021 — API paga da OpenAI para transcrição em produção (concretiza ADR-012)

**Status:** aceito

## Contexto

ADR-012 já havia decidido, desde a V0.4: **"Futuro (produção): trocar para uma API paga (ex.: OpenAI Whisper API) quando o projeto for publicado"** — mas isso ficou registrado como intenção, sem mecanismo concreto (qual provedor, qual modelo, como a troca acontece em runtime).

Planejamento de deploy (V1.0): o modelo do whisper.cpp (`ggml-base.bin`, ~148MB) é deliberadamente excluído da imagem Docker por tamanho/licenciamento (ADR-012) e montado como volume a partir de um caminho do host (`docker-compose.yml`) — não existe equivalente direto disso no Railway (sem bind-mount de um caminho local). Decisão tomada com o usuário: em vez de resolver esse problema de infraestrutura, seguir o que o ADR-012 já havia planejado.

## Decisão

`TranscriptionService` (abstração já existente, ADR-012) ganha uma segunda implementação, `OpenAiTranscriptionService`, que chama a API de transcrição da OpenAI (`POST https://api.openai.com/v1/audio/transcriptions`, modelo `whisper-1`) via `fetch`/`FormData` nativos do Node — sem SDK novo, mesmo estilo enxuto do resto do projeto.

Qual implementação é injetada em `AudioModule` é decidido por uma env var, `TRANSCRIPTION_PROVIDER`:
- **Não definida ou qualquer valor ≠ `openai`** (padrão, dev local): `WhisperTranscriptionService` (whisper.cpp local, ADR-012) — sem custo por uso.
- **`openai`** (produção, Railway): `OpenAiTranscriptionService` — requer `OPENAI_API_KEY`.

## Motivo

- **Resolve o problema de infraestrutura do deploy sem inventar uma solução paralela**: em vez de descobrir como levar um arquivo de 148MB para um volume do Railway (download no boot? bake na imagem, abrindo mão do motivo original de tê-lo fora dela?), a produção simplesmente não roda whisper.cpp — segue a decisão que o próprio ADR-012 já havia registrado como o plano.
- **`whisper-1`, não um modelo mais novo (`gpt-4o-transcribe`/`gpt-4o-mini-transcribe`)**: é o modelo citado explicitamente como exemplo no ADR-012 e confirmado com o usuário — API mais simples e estável (resposta `{ "text": "..." }` direta), suficiente para o caso de uso. Trocar de modelo depois é uma mudança de uma linha (`MODEL` em `openai-transcription.service.ts`), não uma decisão arquitetural nova.
- **Seleção via env var, não via `NODE_ENV`**: mesmo padrão do resto do projeto (`HEAVY_JOB_CONCURRENCY`, `TRANSCRIPTION_QUEUE_CONCURRENCY` etc — sempre uma variável explícita, nunca `NODE_ENV` decidindo comportamento por convenção implícita). Também permite testar o caminho da OpenAI localmente (com uma key de teste) sem precisar simular "produção".
- **Detecção do tipo de áudio real (magic bytes) para o nome do arquivo enviado à OpenAI, não sempre `.wav`**: `/audio/transcribe` aceita MP3/WAV/OGG/FLAC (mesmo validador de `/audio/convert`) — enviar um MP3 rotulado como `.wav` arrisca o parsing errado do lado da OpenAI. Reaproveita `detectAudioType()` já existente (`common/validators/`).
- **Mensagem de erro idêntica à do whisper.cpp** ("Não foi possível transcrever este áudio...") para qualquer falha (rede, autenticação, quota, transcrição vazia) — o cliente não deveria distinguir qual provedor está por trás; detalhe técnico (status HTTP, corpo do erro da OpenAI — que pode conter fragmento da mensagem de erro interna) só no log do servidor, nunca na resposta.
- **Sem SDK oficial da OpenAI como dependência nova**: uma chamada HTTP simples via `fetch`/`FormData` nativos (Node 22) é suficiente e mantém consistência com o resto do projeto, que evita dependências para operações que dá pra fazer direto.

## Consequências

- **Custo por uso em produção**: `whisper-1` custa ~$0.006/minuto de áudio (~$0.36/hora). Para o volume esperado neste estágio do projeto, o custo é marginal, mas é a primeira dependência paga por chamada do projeto — vale monitorar uso real depois do deploy.
- **`OPENAI_API_KEY` é um segredo de produção**: nunca commitado, configurado como variável de ambiente no Railway (mesmo tratamento de `DATABASE_URL`/`REDIS_URL`), documentado em `.env.example` como comentário (sem valor de exemplo real).
- **Dev local continua gratuito**: `TRANSCRIPTION_PROVIDER` não definida (padrão) mantém `WhisperTranscriptionService` — nenhuma mudança no fluxo de desenvolvimento existente, nenhuma cobrança acidental durante testes/dev.
- **`OpenAiTranscriptionService` testado só com HTTP mockado** (`vi.stubGlobal('fetch', ...)`) — diferente do resto do projeto (que testa contra binários/serviços reais sempre que possível), uma chamada real à API é paga e não deveria rodar em todo `npm run test`. Verificação manual (uma chamada real, com a key do usuário) feita uma vez ao configurar o deploy, não automatizada.
- **ADR-012 não é substituído por completo**: `WhisperTranscriptionService` continua sendo o código real usado em desenvolvimento — só o comportamento de produção muda. ADR-012 permanece válido para o contexto de dev; este ADR concretiza especificamente a parte "Futuro (produção)" que ele já havia deixado em aberto.
