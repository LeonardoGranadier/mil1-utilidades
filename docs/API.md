# API

Prefixo: `/api/v1`.

## Limite de requisições (ADR-016)

Todo endpoint responde `429` se um mesmo IP exceder `RATE_LIMIT_MAX` requisições (padrão 60) em `RATE_LIMIT_TTL_SECONDS` (padrão 60s). Guard global — não precisa ser marcado endpoint por endpoint.

## Endpoints assíncronos (fila BullMQ, ADR-019/ADR-020)

Todo endpoint que dispara um processo filho pesado (ffmpeg, whisper-cli, tesseract, gs — marcados abaixo) é **assíncrono**: o `POST` só enfileira e responde `202` com `{ "jobId": string }` na hora, sem esperar o processamento. O cliente consulta `GET .../:jobId` até `status` virar `"completed"` ou `"failed"`.

- **Resultado em texto** (`images/ocr`, `audio/transcribe`): o texto vem embutido na própria resposta de status (`"text"` quando `completed`), sem endpoint de resultado separado.
- **Resultado em arquivo** (os outros 5): a resposta de status só confirma o status (sem o arquivo); um terceiro endpoint, `GET .../:jobId/result`, faz o download do arquivo (`404` se o job não existir, ainda não tiver terminado, ou já tiver passado do TTL).
- Em ambos os casos: `404` em `GET .../:jobId` (e em `.../:jobId/result`, quando existir) se o `jobId` nunca existiu ou já passou do TTL de 10 minutos após terminar. `message` presente quando `status` é `"failed"` (mensagem segura para o cliente; detalhe técnico só no log interno).
- Cada fila tem sua própria variável de concorrência no worker (`*_QUEUE_CONCURRENCY`, ver `.env.example`) — nunca um limite genérico compartilhado entre operações diferentes (lição do ADR-013, superseded por este modelo).
- `GET .../:jobId` e `GET .../:jobId/result` têm limite de requisições próprio (`429` só acima de 300/60s), mais generoso que o padrão da API (ADR-016), porque o uso esperado é polling frequente.

## Implementado

    GET /api/v1/health

Retorna `{ "status": "ok", "timestamp": "<ISO 8601>" }` com `200 OK`. Sem dependências externas (não consulta banco).

    POST /api/v1/links
    Body: { "url": "https://..." }  (apenas http/https)

Cria um link curto. Retorna `201` com `{ "code", "originalUrl", "createdAt" }`. `400` se a URL for inválida/protocolo não permitido, se apontar para um alvo interno/privado (`localhost`, IP privado/link-local, incluindo metadata de cloud — ADR-018), ou se o body tiver campos além de `url`.

    GET /api/v1/links/:code

Redireciona (`302`) para a URL original e registra o acesso em `link_clicks`. `404` se o código não existir, estiver inativo ou expirado.

    POST /api/v1/images/upload
    multipart/form-data, campo "file"

Valida e recebe uma imagem (JPEG/PNG/WebP). Retorna `201` com `{ "originalName", "sizeBytes", "detectedType" }`. `400` se o conteúdo real do arquivo não corresponder a um desses formatos (detecção por assinatura binária, não por extensão/Content-Type), se faltar o arquivo, ou se o campo do formulário tiver nome errado. `413` se exceder 10MB. Arquivo fica só em memória durante a requisição — não persiste em disco.

    POST /api/v1/images/ocr
    multipart/form-data, campo "file"

**Assíncrono (ADR-020)** — mesma validação de `/images/upload`. Retorna `202` com `{ "jobId" }`. `400`/`413` nos mesmos casos do upload (validados antes de enfileirar).

    GET /api/v1/images/ocr/:jobId

Retorna `200` com `{ "status", "text"?, "message"? }` (Tesseract, português+inglês — ADR-008). `text` presente quando `completed`. `message` (mensagem genérica; ex.: imagem corrompida) quando `failed` — detalhe técnico só no log interno. Timeout de processamento: 30s.

    POST /api/v1/pdf/merge
    multipart/form-data, campo "files" (2 a 10 arquivos)

Junta 2+ PDFs em um só, na ordem enviada. Retorna `201` com o PDF resultante (`Content-Type: application/pdf`, `Content-Disposition: attachment`). `400` se enviar menos de 2 arquivos, se algum não tiver assinatura `%PDF-` válida (detecção binária, não extensão/Content-Type), ou exceder 20MB por arquivo (`413`). `500` com mensagem genérica se algum PDF estiver corrompido/criptografado — detalhe técnico só no log interno.

    POST /api/v1/pdf/select-pages
    multipart/form-data, campo "file" + campo de texto "pages" (ex.: "1,3,5-7")

Gera um novo PDF só com as páginas selecionadas, na ordem informada (permite reordenar e repetir páginas). Retorna `201` com o PDF resultante. `400` se `pages` tiver formato inválido, referenciar página fora do intervalo do documento, estiver ausente, ou se o arquivo não tiver assinatura `%PDF-` válida. `500` com mensagem genérica se o PDF de entrada estiver corrompido/criptografado.

    POST /api/v1/pdf/split
    multipart/form-data, campo "file" + campo de texto "groups" (grupos separados por ";", ex.: "1-3;4-6;7")

Separa um PDF em múltiplos arquivos: cada grupo (mesmo formato de `pages` em `select-pages`) vira um PDF, todos dentro de um `.zip` (`parte-1.pdf`, `parte-2.pdf`, ... — ADR-014). Retorna `201` com o `.zip` (`Content-Type: application/zip`). `400` se `groups` estiver ausente, vazio, tiver mais de 50 grupos, referenciar página fora do intervalo do documento (mensagem nomeia qual grupo falhou), ou se o arquivo não tiver assinatura `%PDF-` válida. `500` com mensagem genérica se o PDF de entrada estiver corrompido/criptografado.

    POST /api/v1/pdf/from-image
    multipart/form-data, campo "file"

Converte uma imagem em PDF de 1 página (A4, imagem centralizada, escalada sem ampliar). **Apenas JPEG e PNG** — `@cantoo/pdf-lib` não sabe incorporar WebP, diferente dos outros endpoints de imagem. `400` se o conteúdo real não for JPEG/PNG válido ou se faltar o arquivo. `413` acima de 10MB.

    POST /api/v1/pdf/to-image
    multipart/form-data, campo "file" + campo de texto opcional "page" (padrão: 1)

**Assíncrono (ADR-020)**. `400` se `page` não for um inteiro positivo, se referenciar página fora do intervalo do documento, ou se o arquivo não tiver assinatura `%PDF-` válida — validado ANTES de enfileirar (`pdf-lib`, barato, sem `spawn`). Senão, `202` com `{ "jobId" }`.

    GET /api/v1/pdf/to-image/:jobId
    GET /api/v1/pdf/to-image/:jobId/result

Status (`200` com `{ "status", "message"? }`) e resultado (`200` com a imagem, `Content-Type: image/png`, só quando `completed`) do job — renderiza a página como PNG via `pdftoppm`/poppler-utils (ADR-010). `message` (mensagem genérica) quando `failed`, se o PDF estiver corrompido/criptografado apesar de passar na validação prévia.

    POST /api/v1/pdf/compress
    multipart/form-data, campo "file" + campo de texto opcional "quality" (screen|ebook|printer, padrão: ebook)

**Assíncrono (ADR-020)**. `400` se `quality` não for um dos três valores válidos ou se o arquivo não tiver assinatura `%PDF-` válida. `500` se o PDF estiver corrompido/criptografado — validado com `@cantoo/pdf-lib` ANTES de enfileirar, porque o Ghostscript sozinho não detecta PDFs corrompidos de forma confiável (ADR-011). Senão, `202` com `{ "jobId" }`.

    GET /api/v1/pdf/compress/:jobId
    GET /api/v1/pdf/compress/:jobId/result

Status e resultado (`Content-Type: application/pdf`, só quando `completed`) do job — compressão via Ghostscript, recomprimindo/reamostrando imagens embutidas.

    POST /api/v1/media/extract-audio
    multipart/form-data, campo "file"

**Assíncrono (ADR-020)**. `400` se o conteúdo real não for MP4/WebM válido (assinatura binária) ou se faltar o arquivo. `413` acima de 200MB. Senão, `202` com `{ "jobId" }`.

    GET /api/v1/media/extract-audio/:jobId
    GET /api/v1/media/extract-audio/:jobId/result

Status e resultado (`Content-Type: audio/mpeg`, só quando `completed`) do job — extrai a trilha de áudio como MP3 via FFmpeg. `message` (mensagem genérica) quando `failed` — ex.: vídeo corrompido ou sem trilha de áudio, detalhe técnico só no log interno. Timeout de processamento: 120s.

    POST /api/v1/audio/convert
    multipart/form-data, campo "file" + campo de texto "format" (mp3|wav|ogg)

**Assíncrono (ADR-020)**. Entrada: MP3, WAV, OGG ou FLAC (detecção por assinatura binária). `400` se `format` não for um dos três valores válidos, se faltar, ou se o arquivo de entrada não tiver assinatura de áudio válida. `413` acima de 50MB. Senão, `202` com `{ "jobId" }`.

    GET /api/v1/audio/convert/:jobId
    GET /api/v1/audio/convert/:jobId/result

Status e resultado (áudio convertido, só quando `completed`) do job — conversão via FFmpeg. `message` (mensagem genérica) quando `failed` — ex.: áudio corrompido. Timeout de processamento: 60s.

    POST /api/v1/media/convert-video
    multipart/form-data, campo "file" + campo de texto "format" (mp4|webm) + campo de texto opcional "quality" (low|medium|high, padrão: medium)

**Assíncrono (ADR-020)**. `400` se `format`/`quality` forem inválidos, se `format` faltar, ou se o arquivo não tiver assinatura de vídeo válida. `413` acima de 200MB. Senão, `202` com `{ "jobId" }`.

    GET /api/v1/media/convert-video/:jobId
    GET /api/v1/media/convert-video/:jobId/result

Status e resultado (vídeo transcodificado, só quando `completed`) do job — via FFmpeg (`quality` mapeado para CRF de libx264/libvpx). `message` (mensagem genérica) quando `failed` — ex.: vídeo corrompido. Timeout de processamento: 300s — transcodificação de vídeo é a operação mais pesada do projeto (por isso `VIDEO_CONVERT_QUEUE_CONCURRENCY` tem padrão 1, não 3 — ver `.env.example`).

    POST /api/v1/audio/transcribe
    multipart/form-data, campo "file" + campo de texto opcional "language" (ex.: "pt", "en"; padrão: detecção automática)

**Assíncrono, via fila BullMQ (ADR-019)** — não retorna o texto direto. Retorna `202` com `{ "jobId": string }` imediatamente. `400` se o arquivo de entrada não tiver assinatura de áudio válida ou se faltar. `413` acima de 50MB.

    GET /api/v1/audio/transcribe/:jobId

Consulta o status do job. Retorna `200` com `{ "status": "queued" | "processing" | "completed" | "failed", "text"?: string, "message"?: string }` — `text` presente quando `completed`, `message` quando `failed` (mensagem segura; detalhe técnico só no log interno). `404` se o `jobId` não existir (nunca existiu, ou já passou do TTL de 10 minutos após terminar). Limite de requisições próprio (`429` só acima de 300/60s — ADR-019), mais generoso que o padrão da API (ADR-016) porque o uso esperado é polling frequente.

Motor de transcrição configurável via `TRANSCRIPTION_PROVIDER` (ADR-012/ADR-021):
- **Padrão (dev local)**: whisper.cpp local. `whisper-cli` sai com código 0 mesmo falhando — a saída vazia é o sinal real de falha. Timeout de processamento: 300s. Áudio sem fala (silêncio, tom puro) não é rejeitado — o Whisper tende a "alucinar" um texto plausível em vez de retornar vazio.
- **`TRANSCRIPTION_PROVIDER=openai` (produção)**: API paga da OpenAI (`whisper-1`) — requer `OPENAI_API_KEY`. Timeout de processamento: 120s. Custo por uso (~$0.006/minuto de áudio).

    GET /api/v1/utilities/cep/:cep

Consulta de CEP (BrasilAPI — ADR-029). Retorna `200` com `{ "cep", "state", "city", "neighborhood", "street" }`. `400` se não tiver 8 dígitos. `404` se o CEP não existir. `502` se a BrasilAPI estiver indisponível.

    GET /api/v1/utilities/cnpj/:cnpj

Consulta de CNPJ, dados públicos da Receita Federal (BrasilAPI — ADR-029). Retorna `200` com `{ "cnpj", "razao_social", "nome_fantasia", "descricao_situacao_cadastral", "logradouro", "numero", "bairro", "municipio", "uf", "cep", "ddd_telefone_1", "cnae_fiscal_descricao" }` (e outros campos da BrasilAPI, repassados como vêm). `400` se não tiver 14 dígitos. `404` se o CNPJ não existir. `502` se a BrasilAPI estiver indisponível.

    GET /api/v1/utilities/feriados/:ano

Feriados **nacionais** do ano informado (BrasilAPI — ADR-029; não cobre feriados estaduais/municipais, sem fonte gratuita confiável conhecida). Retorna `200` com um array de `{ "date", "name", "type", "weekday" }`. `400` se `ano` não tiver 4 dígitos.

    GET /api/v1/utilities/fipe/marcas/:tipo
    GET /api/v1/utilities/fipe/modelos/:tipo/:marcaId
    GET /api/v1/utilities/fipe/anos/:tipo/:marcaId/:modeloId
    GET /api/v1/utilities/fipe/detalhes/:tipo/:marcaId/:modeloId/:anoId

Consulta em cascata da tabela FIPE (BrasilAPI — ADR-029), `tipo` ∈ `carros`/`motos`/`caminhoes`. Cada passo devolve a lista pro próximo (`marcas` → `{nome, valor}[]`; `modelos` → `{modelo, valor}[]`; `anos` → `{nome, valor}[]`); `detalhes` devolve `{ "valor", "marca", "modelo", "anoModelo", "combustivel", "codigoFipe", "mesReferencia" }`, o preço em si. `400` se `tipo` for inválido ou algum ID tiver caracteres não esperados. `404` se a combinação não existir.

    GET /api/v1/utilities/cambio/:de/:para?valor=100

Conversão de moedas (Frankfurter, dados do Banco Central Europeu — ADR-030), `de`/`para` são códigos de 3 letras (ex.: `USD`, `BRL`), `valor` opcional (padrão 1). Retorna `200` com `{ "amount", "base", "date", "rates": { "<para>": <valor convertido> } }`. `400` se algum código não tiver 3 letras, se `de` e `para` forem iguais, ou se `valor` não for um número positivo. `404` se o par de moedas não existir. `502` se o Frankfurter estiver indisponível.

    GET /api/v1/utilities/ip/:ip

Localização aproximada de um endereço IP (ipwho.is — ADR-030), IPv4 ou IPv6. Retorna `200` com `{ "ip", "type", "country", "countryCode", "region", "city", "latitude", "longitude", "timezoneId", "isp" }`. `400` se o IP não tiver formato válido, ou se for um IP reservado/privado (mensagem repassada do provedor). `502` se o ipwho.is estiver indisponível.

## Planejado

Endpoints documentados no `SKILL.md` são planejamento até existirem no código.

Entradas devem ser validadas. Erros devem ser consistentes. Não expor stack traces/secrets em produção. A API deve ser reutilizável pelo futuro mobile.
