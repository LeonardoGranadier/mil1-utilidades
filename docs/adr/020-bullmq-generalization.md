# ADR-020 — Redis + BullMQ: generalizar a fila para os outros 6 endpoints (supersede ADR-013)

**Status:** aceito

## Contexto

Pedido explícito do usuário após fechar a auditoria V1.0: "Replicar BullMQ pros outros 6 endpoints" — o próximo passo que o próprio ADR-019 deixou em aberto ("decisão de fazer isso fica para quando houver necessidade real"). Os 6 endpoints ainda síncronos, marcados `@HeavyJob()` (ADR-013): `POST /api/v1/images/ocr`, `POST /api/v1/pdf/compress`, `POST /api/v1/pdf/to-image`, `POST /api/v1/media/extract-audio`, `POST /api/v1/media/convert-video`, `POST /api/v1/audio/convert`.

Diferente do piloto (ADR-019), cujo único resultado é texto (cabe em memória), 5 destes 6 endpoints devolvem um **arquivo binário** — e um deles (`convert-video`) pode chegar a ~300MB, o maior resultado do projeto.

## Decisão

Extraída uma infraestrutura de fila compartilhada, reaproveitada pelos 6 endpoints:

- `HeavyJobStore` (`common/queue/heavy-job-store.service.ts`, `@Global()`): generaliza o `TranscriptionJobStore` do piloto para guardar tanto resultado em **texto** (`text`) quanto em **arquivo** (`resultPath` + `contentType` + `filename`). TTL de 10 min continua igual; ao expirar, também apaga o arquivo do resultado em disco (`unlink`), não só a entrada do Map.
- `HeavyFileJobQueue<TExtra>` (`common/queue/heavy-file-job-queue.ts`): wrapper reaproveitável de fila (`Queue`) + processador (`Worker`) do BullMQ, mesmo processo Nest, sem deploy separado (igual ADR-019). Não é um `@Injectable()` do Nest — cada endpoint instancia e inicia a sua própria dentro de um serviço fininho e injetável (ex.: `PdfCompressQueueService`), o que dá a cada fila seu próprio nome, processador e variável de concorrência.
- Resultado em **arquivo**: guardado em disco (`os.tmpdir()`), não em memória — diferente do piloto (só texto). Um resultado de vídeo de ~300MB não deveria virar um `Buffer` residente por 10 minutos no `Map` do `HeavyJobStore` só esperando ser baixado.
- Endpoints de arquivo ganham um terceiro endpoint (`GET .../:jobId/result`) que faz stream do arquivo via `StreamableFile`; endpoints de texto (só `images/ocr`, junto com o piloto `audio/transcribe`) continuam devolvendo o texto embutido na resposta de status (`GET .../:jobId`), sem endpoint de resultado separado.
- `@Throttle()` dedicado (`JOB_ENDPOINT_THROTTLE`, `{ limit: 300, ttl: 60_000 }`) reaproveitado em todo endpoint de status/resultado, não só no de transcrição — mesmo achado do ADR-019 generalizado.

### `@HeavyJob()` / `HeavyJobLimiterInterceptor` removidos (ADR-013 encerrado)

Com os 7 endpoints pesados (o piloto + estes 6) todos assíncronos, nenhum endpoint chama mais `@HeavyJob()` — o limitador síncrono global (`HeavyJobLimiterInterceptor`, `APP_INTERCEPTOR`) ficou sem uso. Deletados: `common/decorators/heavy-job.decorator.ts`, `common/interceptors/heavy-job-limiter.interceptor.ts` e seu spec, e o registro do interceptor em `app.module.ts`. `HEAVY_JOB_CONCURRENCY` não é mais lido em lugar nenhum — a proteção contra sobrecarga de CPU agora vive na variável de concorrência de cada fila.

## Motivo

- **Abstração compartilhada em vez de duplicar o boilerplate do BullMQ 6 vezes**: `HeavyFileJobQueue` isola a parte igual em todas as filas (criar `Queue`/`Worker`, gravar/ler arquivo temporário de entrada, marcar processando/completo/falho, TTL de eviction); cada endpoint só passa sua função de processamento e nome de fila.
- **`concurrency` de cada fila tem sua PRÓPRIA env var, nunca reaproveitando um valor genérico** — mesma lição do ADR-013→ADR-019, reforçada aqui: `AUDIO_CONVERT_QUEUE_CONCURRENCY`, `VIDEO_EXTRACT_AUDIO_QUEUE_CONCURRENCY`, `VIDEO_CONVERT_QUEUE_CONCURRENCY`, `PDF_COMPRESS_QUEUE_CONCURRENCY`, `PDF_TO_IMAGE_QUEUE_CONCURRENCY`, `OCR_QUEUE_CONCURRENCY`. `VIDEO_CONVERT_QUEUE_CONCURRENCY` tem padrão explícito **1** (não 3): transcodificação de vídeo é a operação mais pesada do projeto, e o padrão genérico da classe (3) oversubscreveria a máquina de dev do mesmo jeito que aconteceu na transcrição (ADR-019).
- **Validação síncrona continua síncrona — só o `spawn` do binário pesado vai para o worker**: `pdf/compress` (Ghostscript não detecta PDF corrompido sozinho — sai com código 0, ADR-011) e `pdf/to-image` (validar se a página pedida existe) mantêm exatamente a mesma checagem (`PDFDocument.load()` + `getPageCount()`) rodando ANTES de enfileirar, em `PdfService.enqueueCompress()`/`enqueueToImage()`, devolvendo `400`/`500` na hora — só o `gs`/`pdftoppm` em si entra no worker. `images/ocr` e os dois endpoints de vídeo não têm essa validação prévia (nunca tiveram) — um vídeo com assinatura válida mas conteúdo corrompido, ou uma imagem ilegível, agora falha de forma assíncrona (job termina `"failed"`), não mais com um `500` síncrono.
- **Evitar dependência circular em `audio/convert`**: `AudioConvertQueueService` precisaria da mesma lógica que já vive em `AudioService`, mas `AudioService` também precisaria de `AudioConvertQueueService` para rotear o enfileiramento — ciclo de DI. Resolvido chamando a função "crua" (`convertAudio()`) direto, com seu próprio try/catch (mensagem de erro idêntica, duplicada em poucas linhas) — `AudioController` injeta `AudioConvertQueueService` diretamente, não mais `AudioService` para esta rota. Trade-off deliberado: preferir um pouco de duplicação de mensagem de erro a um ciclo de módulos. Os dois endpoints de vídeo seguem o mesmo padrão (controller injeta as queue services direto, sem passar por um `VideoService`, que foi removido inteiramente).
- **Testes e2e rodando em paralelo saturam a máquina de dev — achado rodando a suíte real, não só em teoria**: com 6 famílias de fila real (BullMQ + Redis) em vez de 1, `npm run test:e2e` (que sobe uma `AppModule` inteira, com workers reais, para cada arquivo `*.e2e-spec.ts`) passou a estourar timeout de 30-50s em vários jobs quando os 6 arquivos rodavam em paralelo (padrão do Vitest) — não porque o código estava quebrado (a mesma suíte passa em ~23s quando serializada), mas porque `ffmpeg`/`whisper-cli`/`tesseract`/`gs` de 6 processos Nest concorrentes disputavam os mesmos 4 núcleos. Corrigido com `fileParallelism: false` em `vitest.config.e2e.ts`.

## Consequências

- **6 novas variáveis de ambiente opcionais** (documentadas em `.env.example`), cada uma com padrão sensato — nenhuma exige configuração para funcionar em dev.
- **Mesmo resíduo já aceito no piloto** (ADR-019): resultado (texto ou arquivo) não sobrevive a um restart do processo Nest, não escala para múltiplas instâncias do backend. A fila em si (Redis) sobrevive; só o `Map` em memória e os arquivos de resultado em `tmpdir()` se perdem.
- **Frontend ainda não foi migrado**: os 6 formulários correspondentes (`ConvertAudioForm`, `ExtractAudioForm`, `ConvertVideoForm`, `PdfCompressForm`, `PdfToImageForm`, `OcrForm`) e os serviços em `frontend/src/services/*.ts` ainda esperam uma resposta síncrona (`Blob`/JSON direto) — vão quebrar contra o backend novo até serem atualizados para o padrão de polling do `TranscribeAudioForm` (ADR-019). Próximo passo.
- ADR-013 fica com status **superseded por este ADR** — seu texto permanece como registro histórico da decisão original, mas o código que ele descrevia foi removido.
