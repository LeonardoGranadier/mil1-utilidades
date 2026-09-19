# API

Prefixo: `/api/v1`.

## Limite de requisições (ADR-016)

Todo endpoint responde `429` se um mesmo IP exceder `RATE_LIMIT_MAX` requisições (padrão 60) em `RATE_LIMIT_TTL_SECONDS` (padrão 60s). Guard global — não precisa ser marcado endpoint por endpoint.

## Limite de concorrência (ADR-013)

Endpoints que disparam um processo filho pesado (ffmpeg, whisper-cli, tesseract, gs — marcados abaixo) respondem `429` se `HEAVY_JOB_CONCURRENCY` (padrão 3) operações já estiverem em andamento em todo o processo. Sem fila: o cliente precisa tentar de novo mais tarde. (Este é um limite adicional ao de requisições acima — protege contra sobrecarga de CPU mesmo dentro do limite de taxa.)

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

Mesma validação de `/images/upload`. Retorna `201` com `{ "text" }` (Tesseract, português+inglês — ADR-008). `400`/`413` nos mesmos casos do upload. `500` com mensagem genérica se o OCR falhar (ex.: imagem corrompida) — detalhe técnico só no log interno. Timeout de 30s. `429` acima do limite de concorrência (ADR-013).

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

Renderiza uma página do PDF como PNG (`pdftoppm`/poppler-utils — ADR-010). Retorna `201` com a imagem (`Content-Type: image/png`). `400` se `page` não for um inteiro positivo, se referenciar página fora do intervalo do documento, ou se o arquivo não tiver assinatura `%PDF-` válida. `500` com mensagem genérica se o PDF estiver corrompido/criptografado. `429` acima do limite de concorrência (ADR-013).

    POST /api/v1/pdf/compress
    multipart/form-data, campo "file" + campo de texto opcional "quality" (screen|ebook|printer, padrão: ebook)

Comprime um PDF via Ghostscript (ADR-011), recomprimindo/reamostrando imagens embutidas. Retorna `201` com o PDF resultante. `400` se `quality` não for um dos três valores válidos ou se o arquivo não tiver assinatura `%PDF-` válida. `500` com mensagem genérica se o PDF estiver corrompido/criptografado (validado com `@cantoo/pdf-lib` antes de chamar o `gs`, que sozinho não detecta PDFs corrompidos de forma confiável). `429` acima do limite de concorrência (ADR-013).

    POST /api/v1/media/extract-audio
    multipart/form-data, campo "file"

Extrai a trilha de áudio de um vídeo (MP4 ou WebM) como MP3, via FFmpeg. Retorna `201` com o áudio (`Content-Type: audio/mpeg`). `400` se o conteúdo real não for MP4/WebM válido (assinatura binária) ou se faltar o arquivo. `413` acima de 200MB. `500` com mensagem genérica se o vídeo estiver corrompido ou não tiver trilha de áudio — detalhe técnico só no log interno. Timeout de 120s. `429` acima do limite de concorrência (ADR-013).

    POST /api/v1/audio/convert
    multipart/form-data, campo "file" + campo de texto "format" (mp3|wav|ogg)

Converte um áudio (entrada: MP3, WAV, OGG ou FLAC — detecção por assinatura binária) para o formato pedido, via FFmpeg. Retorna `201` com o áudio convertido. `400` se `format` não for um dos três valores válidos, se faltar, ou se o arquivo de entrada não tiver assinatura de áudio válida. `413` acima de 50MB. `500` com mensagem genérica se o áudio estiver corrompido — detalhe técnico só no log interno. Timeout de 60s. `429` acima do limite de concorrência (ADR-013).

    POST /api/v1/media/convert-video
    multipart/form-data, campo "file" + campo de texto "format" (mp4|webm) + campo de texto opcional "quality" (low|medium|high, padrão: medium)

Transcodifica um vídeo (MP4 ou WebM) para o formato/qualidade pedidos, via FFmpeg (`quality` mapeado para CRF de libx264/libvpx). Retorna `201` com o vídeo resultante. `400` se `format`/`quality` forem inválidos, se `format` faltar, ou se o arquivo não tiver assinatura de vídeo válida. `413` acima de 200MB. `500` com mensagem genérica se o vídeo estiver corrompido. Timeout de 300s — transcodificação de vídeo é bem mais pesada que as outras operações de mídia. `429` acima do limite de concorrência (ADR-013).

    POST /api/v1/audio/transcribe
    multipart/form-data, campo "file" + campo de texto opcional "language" (ex.: "pt", "en"; padrão: detecção automática)

**Assíncrono, via fila BullMQ (ADR-019)** — não retorna o texto direto. Retorna `202` com `{ "jobId": string }` imediatamente. `400` se o arquivo de entrada não tiver assinatura de áudio válida ou se faltar. `413` acima de 50MB.

    GET /api/v1/audio/transcribe/:jobId

Consulta o status do job. Retorna `200` com `{ "status": "queued" | "processing" | "completed" | "failed", "text"?: string, "message"?: string }` — `text` presente quando `completed`, `message` quando `failed` (mensagem segura; detalhe técnico só no log interno — `whisper-cli` sai com código 0 mesmo falhando, a saída vazia é o sinal real de falha, ADR-012). `404` se o `jobId` não existir (nunca existiu, ou já passou do TTL de 10 minutos após terminar). Timeout de processamento: 300s. Áudio sem fala (silêncio, tom puro) não é rejeitado — o Whisper tende a "alucinar" um texto plausível em vez de retornar vazio (ADR-012). Limite de requisições próprio (`429` só acima de 300/60s — ADR-019), mais generoso que o padrão da API (ADR-016) porque o uso esperado é polling frequente.

## Planejado

Endpoints documentados no `SKILL.md` são planejamento até existirem no código.

Entradas devem ser validadas. Erros devem ser consistentes. Não expor stack traces/secrets em produção. A API deve ser reutilizável pelo futuro mobile.
