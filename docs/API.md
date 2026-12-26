# API

Prefixo: `/api/v1`.

## Limite de requisições (ADR-016)

Todo endpoint responde `429` se um mesmo IP exceder `RATE_LIMIT_MAX` requisições (padrão 60) em `RATE_LIMIT_TTL_SECONDS` (padrão 60s). Guard global — não precisa ser marcado endpoint por endpoint. Mensagem do `429`: "Muitas requisições em pouco tempo. Aguarde um pouco e tente de novo." (ADR-092).

Erros de upload do framework vêm em PT (ADR-092): `413` "O arquivo passa do limite de N MB desta ferramenta." (limite real da rota), `400` "Envie no máximo N arquivos." / "Envie só um arquivo." / "Envie um arquivo." / envio interrompido. Corpo JSON acima de 100 kb: `413` "O conteúdo enviado é grande demais.".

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
    Body: { "url": "https://..." }  (apenas http/https, até 8192 caracteres)

Cria um link curto. Retorna `201` com `{ "code", "originalUrl", "createdAt" }`. `400` (mensagens em PT, ADR-091) se a URL for inválida/protocolo não permitido, se passar de 8192 caracteres, se apontar para um alvo interno/privado (`localhost`, IP privado/link-local, incluindo metadata de cloud — ADR-018 — e IPv4 embutido em IPv6, `::ffff:a.b.c.d` — ADR-091), se tiver usuário/senha antes do `@` (ADR-091), ou se o body tiver campos além de `url`. O formulário acrescenta `https://` quando o endereço vem sem esquema.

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

    POST /api/v1/pdf/from-word
    POST /api/v1/pdf/from-spreadsheet
    POST /api/v1/pdf/from-presentation
    multipart/form-data, campo "file" (+ "landscape" = true|false opcional, só em from-spreadsheet)

**Assíncrono (ADR-020)**. Converte em PDF pelo Gotenberg/LibreOffice, num serviço separado (ADR-085/086). Cada rota aceita só a sua família, reconhecida pelo **conteúdo**: `from-word` aceita `.docx`/`.doc`/`.odt`, `from-spreadsheet` aceita `.xlsx`/`.xls`/`.ods` e `from-presentation` aceita `.pptx`/`.ppt`/`.odp`. Respostas:

- `202` com `{ "jobId" }` quando tudo certo.
- `400` se o arquivo for de outra família, estiver protegido por senha (mensagem própria) ou faltar, ou se `landscape` não for `true`/`false`.
- `413` acima de 20 MB.
- `503` na hora, sem criar job, se o conversor não estiver configurado.

`landscape=true` deita a página. A opção "uma página por aba" do Gotenberg não é usada, porque incluiria as abas ocultas.

    GET /api/v1/pdf/{from-word|from-spreadsheet|from-presentation}/:jobId
    GET /api/v1/pdf/{from-word|from-spreadsheet|from-presentation}/:jobId/result

Status e resultado (`Content-Type: application/pdf`, só quando `completed`). As três ferramentas dividem a mesma fila (`office-to-pdf`), então qualquer prefixo acha o job. Se o job falhar, `message` traz uma destas mensagens:

- arquivo danificado: o LibreOffice não conseguiu abrir;
- não foi possível converter: por exemplo, uma senha que só aparece na conversão;
- conversor indisponível: problema no serviço, não no arquivo.

    POST /api/v1/pdf/to-word
    multipart/form-data, campo "file" (PDF, até 20 MB)

**Assíncrono (ADR-020)**. Converte o PDF em Word (`.docx`) no serviço `mil1-pdf-para-word` (ADR-093), separado e só na rede privada, de código público (AGPL). PDF com texto passa pelo pdf2docx; PDF escaneado (sem camada de texto) passa por OCR. `400` se o arquivo não for PDF (assinatura) ou faltar; `413` acima de 20 MB; `503` na hora se o serviço não estiver configurado (`PDF_TO_WORD_*`). Senão, `202` com `{ "jobId" }`.

    GET /api/v1/pdf/to-word/:jobId
    GET /api/v1/pdf/to-word/:jobId/result

Status e resultado (`Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document`). Quando o Word saiu por OCR, o status `completed` traz `note` com o aviso para o usuário. Em `failed`, `message` explica: PDF com senha, danificado, mais de 50 páginas (escaneado: mais de 20), sem texto nem no OCR, conversão demorada demais, ou conversor indisponível.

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

    POST /api/v1/media/trim
    multipart/form-data, campo "file" + campos de texto "start"/"end" (segundos ou "HH:MM:SS")

**Assíncrono (ADR-020/ADR-033)**. Aceita áudio OU vídeo no mesmo endpoint — tipo detectado pelo conteúdo real do arquivo (`MediaSignatureValidator`), não por um campo escolhido no formulário. `400` se `start`/`end` faltarem ou o arquivo não for reconhecido como áudio/vídeo válido. `413` acima de 200MB. Senão, `202` com `{ "jobId" }`.

    GET /api/v1/media/trim/:jobId
    GET /api/v1/media/trim/:jobId/result

Status e resultado (MP3 ou MP4, conforme o tipo de entrada, só quando `completed`) do job — corte via FFmpeg. `message` quando `failed`. Timeout de processamento: 180s.

    POST /api/v1/media/merge
    multipart/form-data, campo "files" (2 a 10 arquivos, todos do mesmo tipo)

**Assíncrono (ADR-020/ADR-033)** — única ferramenta do projeto que enfileira **vários** arquivos de entrada (`HeavyMultiFileJobQueue`, irmã do `HeavyFileJobQueue` original). `400` se enviar menos de 2 arquivos, ou se os arquivos não forem todos do mesmo tipo (só áudios, ou só vídeos) — validado antes de enfileirar. `413` acima de 200MB por arquivo. Senão, `202` com `{ "jobId" }`. Vídeos de resoluções/fps diferentes são levados à resolução e ao fps do primeiro (encaixados, com faixas pretas se a proporção diferir); vídeo sem áudio entra com silêncio da própria duração; se nenhum tiver áudio, a saída sai sem faixa de áudio (ADR-078).

    GET /api/v1/media/merge/:jobId
    GET /api/v1/media/merge/:jobId/result

Status e resultado (MP3 ou MP4, só quando `completed`) do job — concatenação via filtro `concat` do FFmpeg. `message` quando `failed`. Timeout de processamento: 180s.

    POST /api/v1/media/mute
    multipart/form-data, campo "file"

**Assíncrono (ADR-020/ADR-033)**. `400` se o arquivo não tiver assinatura de vídeo válida. `413` acima de 200MB. Senão, `202` com `{ "jobId" }`.

    GET /api/v1/media/mute/:jobId
    GET /api/v1/media/mute/:jobId/result

Status e resultado (`Content-Type: video/mp4`, só quando `completed`) do job — remove a trilha de áudio (`ffmpeg -an`). `message` quando `failed`. Timeout de processamento: 180s.

    POST /api/v1/media/speed
    multipart/form-data, campo "file" + campo de texto "factor" (0.5 a 2.0)

**Assíncrono (ADR-020/ADR-033)**. Aceita áudio OU vídeo no mesmo endpoint (mesmo princípio de `media/trim`). `400` se `factor` faltar, não for número, estiver fora do intervalo 0.5–2.0 (limite do filtro `atempo` do FFmpeg numa única instância), ou o arquivo não for reconhecido como áudio/vídeo válido. `413` acima de 200MB. Senão, `202` com `{ "jobId" }`. Vídeo sem faixa de áudio: só a imagem é acelerada e a saída fica sem áudio (ADR-078).

    GET /api/v1/media/speed/:jobId
    GET /api/v1/media/speed/:jobId/result

Status e resultado (MP3 ou MP4, conforme o tipo de entrada, só quando `completed`) do job. `message` quando `failed`. Timeout de processamento: 180s.

    POST /api/v1/media/to-gif
    multipart/form-data, campo "file"

**Assíncrono (ADR-020/ADR-033)**. `400` se o arquivo não tiver assinatura de vídeo válida. `413` acima de 200MB. Senão, `202` com `{ "jobId" }`.

    GET /api/v1/media/to-gif/:jobId
    GET /api/v1/media/to-gif/:jobId/result

Status e resultado (`Content-Type: image/gif`, só quando `completed`) do job — GIF a 10fps, largura máxima 480px (sem esses limites o arquivo fica inviável). `message` quando `failed`. Timeout de processamento: 120s.

    POST /api/v1/media/sound-sticker
    multipart/form-data, campos de arquivo "image" (JPEG/PNG/WebP) e "audio" (MP3/WAV/OGG/FLAC) + campos de texto opcionais "start" (segundos, padrão 0) e "duration" (1 a 10 segundos, padrão 5)

**Assíncrono (ADR-020/ADR-099)**. `400` se faltar um dos arquivos, se a assinatura não corresponder ou se `start`/`duration` forem inválidos. `413` com imagem acima de 10MB ou áudio acima de 50MB. Senão, `202` com `{ "jobId" }`.

    GET /api/v1/media/sound-sticker/:jobId
    GET /api/v1/media/sound-sticker/:jobId/result

Status e resultado (`Content-Type: video/mp4`, só quando `completed`) do job — MP4 640x640 (H.264 + AAC), que termina junto com o áudio se ele for mais curto que `duration`. `message` quando `failed` (ex.: `start` além do fim do áudio). Timeout de processamento: 60s.

    POST /api/v1/media/extract-frame
    multipart/form-data, campo "file" + campo de texto "timestamp" (segundos ou "HH:MM:SS")

**Assíncrono (ADR-020/ADR-033)**. `400` se `timestamp` faltar ou o arquivo não tiver assinatura de vídeo válida. `413` acima de 200MB. Senão, `202` com `{ "jobId" }`.

    GET /api/v1/media/extract-frame/:jobId
    GET /api/v1/media/extract-frame/:jobId/result

Status e resultado (`Content-Type: image/png`, só quando `completed`) do job — frame no timestamp pedido, via FFmpeg. `message` quando `failed` (ex.: timestamp além da duração do vídeo). Timeout de processamento: 120s.

    POST /api/v1/audio/transcribe
    multipart/form-data, campo "file" + campo de texto opcional "language" (ex.: "pt", "en"; padrão: detecção automática)

**Assíncrono, via fila BullMQ (ADR-019)** — não retorna o texto direto. Retorna `202` com `{ "jobId": string }` imediatamente. `400` se o arquivo de entrada não tiver assinatura de áudio válida ou se faltar. `413` acima de 25MB (limite da API da OpenAI usada em produção; menor que os 50MB dos outros endpoints de áudio, ADR-078).

    GET /api/v1/audio/transcribe/:jobId

Consulta o status do job. Retorna `200` com `{ "status": "queued" | "processing" | "completed" | "failed", "text"?: string, "message"?: string }` — `text` presente quando `completed`, `message` quando `failed` (mensagem segura; detalhe técnico só no log interno). `404` se o `jobId` não existir (nunca existiu, ou já passou do TTL de 10 minutos após terminar). Limite de requisições próprio (`429` só acima de 300/60s — ADR-019), mais generoso que o padrão da API (ADR-016) porque o uso esperado é polling frequente.

Motor de transcrição configurável via `TRANSCRIPTION_PROVIDER` (ADR-012/ADR-021):
- **Padrão (dev local)**: whisper.cpp local. `whisper-cli` sai com código 0 mesmo falhando — a saída vazia é o sinal real de falha. Timeout de processamento: 300s. Áudio sem fala (silêncio, tom puro) não é rejeitado — o Whisper tende a "alucinar" um texto plausível em vez de retornar vazio.
- **`TRANSCRIPTION_PROVIDER=openai` (produção)**: API paga da OpenAI (`whisper-1`) — requer `OPENAI_API_KEY`. Timeout de processamento: 120s. Custo por uso (~$0.006/minuto de áudio).

Limite de uso, somado com `audio/subtitle` (ADR-126): `429` depois de 5 pedidos por hora por visitante ou de 300 minutos de áudio por dia no site; `400` para áudio acima de 60 minutos ou ilegível.

    POST /api/v1/audio/subtitle
    multipart/form-data, campo "file" + campo de texto opcional "language" (ADR-033)

Mesmo DTO/fluxo de `audio/transcribe` — extensão direta dela, cada motor de transcrição decide como conseguir o formato com timestamps a partir da própria fonte (`whisper-cli -osrt`, ou `response_format: 'srt'` na API da OpenAI). Retorna `202` com `{ "jobId" }`. Mesmas validações/limites de `audio/transcribe`.

    GET /api/v1/audio/subtitle/:jobId

Mesmo formato de `audio/transcribe/:jobId` (`text` é o conteúdo do `.srt`, não frase corrida) — sem endpoint `/result` separado, resultado embutido na resposta de status.

    POST /api/v1/audio/normalize
    multipart/form-data, campo "file"

**Assíncrono (ADR-020/ADR-033)**. Entrada: MP3, WAV, OGG ou FLAC. `400` se o arquivo não tiver assinatura de áudio válida. `413` acima de 50MB. Senão, `202` com `{ "jobId" }`.

    GET /api/v1/audio/normalize/:jobId
    GET /api/v1/audio/normalize/:jobId/result

Status e resultado (`Content-Type: audio/mpeg`, só quando `completed`) do job — filtro `loudnorm` (padrão EBU R128) via FFmpeg. `message` quando `failed`. Timeout de processamento: 60s.

    GET /api/v1/utilities/cep/:cep

Consulta de CEP (BrasilAPI — ADR-029). Retorna `200` com `{ "cep", "state", "city", "neighborhood", "street" }`. `400` se não tiver 8 dígitos. `404` se o CEP não existir. `502` se a BrasilAPI estiver indisponível.

    GET /api/v1/utilities/cnpj/:cnpj

Consulta de CNPJ, dados públicos da Receita Federal (BrasilAPI — ADR-029). Retorna `200` com `{ "cnpj", "razao_social", "nome_fantasia", "descricao_situacao_cadastral", "logradouro", "numero", "bairro", "municipio", "uf", "cep", "ddd_telefone_1", "cnae_fiscal_descricao" }` (e outros campos da BrasilAPI, repassados como vêm). Aceita o CNPJ com letras (desde julho de 2026). `400` se não tiver 14 caracteres. `404` se o CNPJ não existir. `502` se a BrasilAPI estiver indisponível.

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

    GET /api/v1/utilities/cotacao/:ticker

Cotação de uma ação ou FII da B3 pelo ticker (brapi.dev — ADR-047), com até 30 minutos de atraso. Exige `BRAPI_API_KEY` configurada no servidor (enviada via header `Authorization: Bearer`, nunca na URL — evita vazar a key em log de erro). Retorna `200` com `{ "symbol", "name", "currency", "price", "changePercent", "dayLow", "dayHigh", "previousClose", "marketTime", "priceEarnings", "earningsPerShare", "logoUrl" }` — `priceEarnings`/`earningsPerShare`/`logoUrl` vêm `null` quando a brapi.dev não tem esse dado (comum em FIIs, que não têm P/L). `400` se o ticker não tiver o formato de um código da B3. `404` se o ticker não existir. `502` se a brapi.dev estiver indisponível.

    GET /api/v1/utilities/cotacoes?tickers=PETR4,VALE3,ITUB4

Cotação de 2 a 5 ativos (comparador — ADR-048), mesmo formato de resposta de `cotacao/:ticker`, mas como array, na ordem pedida. Rota própria (plural), não `cotacao/comparar` — evita colidir com a rota de ticker único. O backend consulta a brapi.dev **um ticker por vez, em sequência** (ADR-091): o plano gratuito aceita 1 ativo por requisição e recusa requisições simultâneas. Tickers repetidos (ignorando maiúsculas/espaços) e vazios são descartados. `400` se sobrarem menos de 2 ou mais de 5 tickers diferentes, ou se algum não tiver formato válido. `404` com os códigos que não existem ("Ticker não encontrado: XXXX9."). `502` se a brapi.dev estiver indisponível.

    GET /api/v1/utilities/ranking/:tipo?limite=10

Ranking de ações da B3 (ADR-048), `tipo` ∈ `altas`/`baixas`/`volume`, `limite` opcional (padrão 10, máximo 20). Retorna `200` com um array de `{ "symbol", "name", "price", "changePercent", "volume", "logoUrl" }` (`logoUrl` vem `null` quando a brapi.dev não retorna logo pro ativo — ADR-050 — ou quando devolve o logo genérico da própria brapi, `icons/BRAPI.svg` — ADR-091). Tickers do mercado fracionário (`…F`, ex.: `PETR4F`) ficam de fora em todos os tipos (ADR-091). Para `altas`/`baixas`, exclui ações com volume abaixo de 100 mil no dia (achado real: sem esse filtro, o topo do ranking por variação % é dominado por ações com liquidez irrisória) — `volume` não precisa desse filtro, já ordena por liquidez de propósito. `400` se `tipo` for inválido ou `limite` estiver fora de 1-20.

    GET /api/v1/congress/deputies
    GET /api/v1/congress/deputies/:id/expenses/:year
    GET /api/v1/congress/deputies/:id/votes
    GET /api/v1/congress/senators
    GET /api/v1/congress/senators/:id/expenses/:year
    GET /api/v1/congress/senators/:id/votes

Parlamentares em exercício, dos dados abertos da Câmara e do Senado (ADR-117). A lista devolve `{ "id", "name", "party", "state", "photo", "page" }[]`. `expenses` devolve `{ "year", "quota": { "total", "items": { "name", "value" }[] }, "others" }` (`others` é `null` na Câmara). `votes` devolve até 10 votações `{ "id", "date", "bill", "summary", "question", "result", "vote" }`, com `vote` `null` se não há registro. Cache em memória: 6 horas (listas e gastos) e 1 hora (votações). `400` se o ano for inválido (de 2019 ao atual). `404` se o id não estiver na lista em exercício. `502` se a fonte estiver indisponível ou se faltar qualquer página dos gastos.

    GET /api/v1/astronomy/asteroids

Asteroides conhecidos que passam a menos de 0,05 UA (7,5 milhões de km) da Terra nos próximos 30 dias, da NASA/JPL (ADR-128), em ordem de data. Devolve `{ "id", "name", "time", "timeMargin", "distance", "minDistance", "maxDistance", "speed", "size" }[]`: `time` em UTC (ISO), `timeMargin` em minutos, distâncias em km, `speed` em km/s e `size` `{ "min", "max" }` em metros (iguais quando o tamanho foi medido, `null` sem dado). Cache em memória de 6 horas. `502` se a NASA estiver indisponível.

    POST /api/v1/media/download-url
    Body: { "url": "https://... ou http://...", "mediaType": "video" | "audio", "quality"?: "<altura exata, ex.: 360>" }

**Assíncrono (ADR-020/ADR-070/ADR-071)**, mas o processamento não roda neste backend: é repassado ao media-api (serviço Python separado, só na rede privada do Railway). Baixa vídeo (no formato da origem, sem recodificar; `quality` é a **altura exata**, uma das `availableHeights` de `.../info`, de 100 a 1080; sem `quality`, a maior até 1080p) **sempre com som**, ou só o áudio (MP3), de **qualquer site** que o yt-dlp consiga baixar ou de um link direto de arquivo (ADR-071). Nada é contornado: se o site bloquear, o job falha. `400` se o body for inválido (só `http`/`https`, campos extras recusados, `quality` fora de 100-1080), se o endereço apontar para rede interna (SSRF, checado também no socket do media-api), se a página tiver vários vídeos, se o vídeo não tiver a altura pedida, se o vídeo passar de 30 min ou for transmissão ao vivo, ou se o link não puder ser lido. A mensagem vem pronta para exibir ao usuário. `429` acima de **10 pedidos por 10 minutos** por IP (mais restrito que o padrão, porque cada pedido gera tráfego real de download). `503` se o serviço de download estiver indisponível ou não configurado (`MEDIA_API_URL`/`MEDIA_API_KEY`), afetando só esta ferramenta. Senão, `202` com `{ "jobId" }`.

    GET /api/v1/media/download-url/:jobId
    GET /api/v1/media/download-url/:jobId/result

Status (`{ "status", "progress"?, "message"? }`, com `progress` de 0 a 100 durante o download) e resultado (MP4/WebM ou MP3, `Content-Disposition` com o título do vídeo) do job. O vídeo vem na altura pedida e com som: o áudio é conferido no arquivo real (`ffprobe`) e, se a versão escolhida for muda, o media-api junta o áudio de outra versão com FFmpeg, sem recodificar o vídeo. Para baixar, o frontend usa um link direto para `/result` em vez de `fetch` + blob: o navegador grava o arquivo direto em disco, lendo o nome do `Content-Disposition` sem depender de CORS. `400` se `jobId` não for um UUID v4. `404` se o job não existir ou já tiver expirado: o arquivo fica disponível por 60 minutos depois de pronto, diferente dos 10 minutos dos jobs locais. `message` quando `failed` (ex.: arquivo acima de 500 MB).

    POST /api/v1/media/download-url/info
    Body: { "url": "https://..." }

Lê o link **antes** de baixar: `200` com `{ "title", "uploader", "duration", "thumbnail", "availableHeights", "hasVideo" }` (`availableHeights`: alturas reais do vídeo até 1080, em ordem crescente; um link direto costuma vir com `[]` e `hasVideo: true`, e aí baixa o original; `thumbnail` só se for HTTPS, senão `null`). Mesmos `400`/`503` do `POST` acima. `429` acima de 30 pedidos por 10 minutos por IP.

## Autenticação (ADR-040)

Login **opcional** via Google OAuth — só pra sincronizar favoritos/histórico entre aparelhos (SKILL.md §36/§37); nenhuma ferramenta do site exige conta. Sessão via cookie `httpOnly`/`Secure` (`mil1_session`, JWT assinado, 30 dias) — não por header `Authorization`. Todo endpoint abaixo (exceto os dois de login em si) exige esse cookie; sem ele, `401`.

    GET /api/v1/auth/google

Redireciona (`302`) pro consentimento do Google. Não é uma chamada de API (`fetch`/XHR) — precisa ser navegação de página inteira do navegador, já que o fluxo OAuth em si depende disso.

    GET /api/v1/auth/google/callback

Só o Google chama esta rota (URI de redirecionamento configurada no Google Cloud Console). Cria a conta no primeiro login ou atualiza nome/e-mail/foto nos seguintes (identidade estável é o `google_id`, não o e-mail). Define o cookie de sessão e redireciona (`302`) pro frontend com um hash especial (`#__mil1_just_logged_in`) que sinaliza pro frontend migrar o que estava no `localStorage` pra conta (ver `POST /sync/migrate`).

    GET /api/v1/auth/me

Retorna `200` com `{ "id", "name", "email", "avatarUrl" }` do usuário logado. `401` sem sessão válida.

    POST /api/v1/auth/logout

Limpa o cookie de sessão. Retorna `204`.

    DELETE /api/v1/auth/me

Exclui a conta — `favorites`/`history_entries` são apagados em cascata (constraint do banco, ver `docs/DATABASE.md`). Sem confirmação por senha (não existe senha nesta conta, só Google) — o próprio cookie de sessão já prova a identidade. Retorna `204`. Direito à exclusão de dados, LGPD.

## Favoritos e histórico sincronizados (ADR-040)

Extensão da versão local em `localStorage` (ADR-039) — exige login (ver seção acima). `toolId` no corpo/URL está sempre no formato `"categoriaId/ferramentaId"` (mesmo formato do hash de navegação, ADR-025).

    GET /api/v1/sync/favorites

Retorna `200` com um array de `toolId` (strings).

    POST /api/v1/sync/favorites
    Body: { "toolId": "pdf/comprimir" }

Adiciona um favorito (idempotente — favoritar de novo não duplica). Retorna `204`.

    DELETE /api/v1/sync/favorites/:toolId

`:toolId` precisa vir URL-encoded (contém "/", ex.: `pdf%2Fcomprimir`) — o Express decodifica o parâmetro sozinho sem tratar o "/" codificado como separador de rota. Retorna `204` mesmo se o favorito não existia.

    GET /api/v1/sync/history

Retorna `200` com um array de `{ "toolId", "visitedAt" }` (epoch ms), mais recente primeiro, limitado às últimas 15 entradas.

    POST /api/v1/sync/history
    Body: { "toolId": "pdf/comprimir" }

Registra uma visita — revisitar atualiza `visitedAt` em vez de duplicar. Poda automaticamente pras últimas 15. Retorna `204`.

    DELETE /api/v1/sync/history

Limpa todo o histórico da conta. Retorna `204`.

    POST /api/v1/sync/migrate
    Body: { "favorites": ["pdf/comprimir"], "history": [{ "toolId": "pdf/comprimir", "visitedAt": 1700000000000 }] }

Chamado uma vez pelo frontend, logo depois do primeiro login (ver hash especial do callback acima) — traz o que já estava só no `localStorage` pra conta, sem perguntar (decisão do usuário). Favoritos são só adicionados (união); histórico mantém a visita mais recente por `toolId` entre a local e a que já existia na conta (nunca "volta no tempo"). Retorna `204`.

## Planejado

Endpoints documentados no `SKILL.md` são planejamento até existirem no código.

Entradas devem ser validadas. Erros devem ser consistentes. Não expor stack traces/secrets em produção. A API deve ser reutilizável pelo futuro mobile.
