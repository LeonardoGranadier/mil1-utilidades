# ADR-013 — Limitador de concorrência em processo para operações pesadas

**Status:** superseded por ADR-020 (todos os 7 endpoints pesados migraram para fila assíncrona; `@HeavyJob()`/`HeavyJobLimiterInterceptor` foram removidos)

## Contexto

SKILL.md §41 pede revisar, antes de produção da V0.4: consumo de CPU, memória, timeout, concorrência e limpeza de arquivos. Timeout, limite de tamanho de upload/saída e limpeza de arquivos temporários já estavam cobertos em cada operação (`TIMEOUT_MS`/`MAX_OUTPUT_BYTES` em cada `*.ts` que chama `spawn`, `try/finally` com `unlink` no `pdftoppm`/`whisper-cli`).

Concorrência não tinha nenhum limite: qualquer número de requisições simultâneas dispara processos filhos (`ffmpeg`, `whisper-cli`, `tesseract`, `gs`) em paralelo, sem fila nem cap algum. Na máquina de desenvolvimento (4 núcleos), uma única transcrição já usa 4 threads do `whisper-cli` — duas transcrições simultâneas, ou uma transcrição concorrendo com uma conversão de vídeo, já disputam os mesmos núcleos.

## Decisão

Um interceptor global (`HeavyJobLimiterInterceptor`, registrado via `APP_INTERCEPTOR`) limita quantos endpoints marcados com o decorator `@HeavyJob()` rodam ao mesmo tempo em todo o processo (padrão: 3, configurável via `HEAVY_JOB_CONCURRENCY`). Acima do limite, responde `429` imediatamente — sem fila, sem esperar.

Marcados com `@HeavyJob()`: `POST /api/v1/images/ocr` (Tesseract), `POST /api/v1/pdf/to-image` (pdftoppm), `POST /api/v1/pdf/compress` (Ghostscript), `POST /api/v1/media/extract-audio`, `POST /api/v1/media/convert-video`, `POST /api/v1/audio/convert`, `POST /api/v1/audio/transcribe` (todos via FFmpeg ou whisper-cli). Não marcados: encurtador de links, `pdf/merge`/`select-pages`/`from-image` (só `@cantoo/pdf-lib`, JS puro, sem processo filho), `health`.

## Motivo

- Proteção própria contra auto-DoS: sem isso, N requisições simultâneas competem pelos mesmos núcleos indefinidamente, degradando (ou travando) o processo inteiro — inclusive endpoints leves como `health` e o encurtador de links, que compartilham o mesmo processo Node.
- **Sem fila real (BullMQ/Redis/workers) de propósito** — isso é infraestrutura "conforme necessidade" (SKILL.md §42, V0.5), não uma revisão de V0.4. Um `Interceptor` + `Reflector` do próprio NestJS, sem nova dependência, já resolve o problema imediato (recusar na hora, com mensagem clara) sem antecipar infraestrutura que ainda não é necessária.
- Implementado como interceptor global + decorator (`@HeavyJob()`) em vez de um guard: guards não têm um hook nativo para "liberar a vaga depois que a resposta terminar" — o interceptor usa `finalize()` do RxJS, que libera a vaga tanto em sucesso quanto em erro quanto em desconexão do cliente.

## Consequências

- `HEAVY_JOB_CONCURRENCY` (padrão 3) é um ponto de partida (SKILL.md §95), não um número calibrado com carga real — ajustar conforme uso real em produção.
- Cliente que recebe `429` precisa tentar de novo mais tarde; não há retry automático nem fila — isso é intencional por ora.
- **Achado ao testar manualmente contra o servidor real:** `nest start --watch` spawna `dist/main` como processo filho; matar só o wrapper (`pkill -f "nest start"`) deixa esse filho órfão, ainda vivo e ainda segurando a porta 3000. Isso causou uma falsa sensação de que o servidor tinha reiniciado com uma env var nova quando na verdade uma instância órfã antiga (sem o código novo) continuava respondendo — só descoberto comparando o PID que realmente está com a porta aberta (`lsof -i :3000`) contra o PID recém-criado. Ao reiniciar o servidor de desenvolvimento para testes manuais, sempre matar processo pai e filho (ou conferir `lsof -i :3000`) antes de assumir que a reinicialização funcionou.
