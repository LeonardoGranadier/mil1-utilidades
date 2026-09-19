# Changelog

## [Unreleased]
### Adicionado
- Starter kit AI-ready.
- SKILL mestre completo.
- CLAUDE.md e AGENTS.md.
- Arquitetura, roadmap, segurança, API, banco e ADRs iniciais.
- Repositório Git inicializado (branch `main`), commit inicial com a documentação de fundação.
- Backend NestJS + TypeScript inicializado em `backend/` (ESM, npm).
- Endpoint `GET /api/v1/health` implementado (módulo `health`, controller fino + service).
- Testes unitário e e2e do módulo `health`.
- Frontend React + TypeScript + Vite inicializado em `frontend/`, consumindo `GET /api/v1/health` e exibindo o resultado.
- CORS explícito no backend liberando apenas a origem do Vite em desenvolvimento (`FRONTEND_URL`, padrão `http://localhost:5173`).
- `.env` (raiz) compartilhado entre backend e frontend; `vite.config.ts` usa `envDir` apontando para a raiz do projeto.
- Filtro global de exceções (`AllExceptionsFilter`) padronizando respostas de erro (`statusCode`, `message`, `path`, `timestamp`) sem vazar stack trace ao cliente.
- PostgreSQL 18 instalado localmente (dev); banco `mil1_utilidades`, role `mil1`. ADR-007 registra Prisma como ORM.
- Schema Prisma inicial (`ShortLink`, `LinkClick`) e primeira migration (`init_short_links`).
- `PrismaService`/`PrismaModule` (global) usando driver adapter `@prisma/adapter-pg`, exigido pelo Prisma 7 em runtime.
- Encurtador de links: `POST /api/v1/links` (gera código de 7 caracteres, alfabeto sem ambiguidade visual, retry em colisão) e `GET /api/v1/links/:code` (redirect 302 + registro de clique). `ValidationPipe` global habilitado (`whitelist`, `forbidNonWhitelisted`, `transform`).
- Testes unitário (geração de código, `LinksService` com Prisma mockado) e e2e (fluxo completo contra banco real).
- UI do encurtador de links no frontend (`features/links/LinkShortenerForm`): cria link, mostra e copia o link curto. `services/api.ts` passa a extrair a mensagem de erro real do backend.
- Upload seguro de imagens: `POST /api/v1/images/upload` valida JPEG/PNG/WebP pela assinatura binária real (`detectImageType`), não por extensão/Content-Type. `memoryStorage` do multer (nunca toca disco), limite de 10MB, campo `originalname` só usado para exibição.
- OCR: `POST /api/v1/images/ocr` (Tesseract nativo, português+inglês — ADR-008). Abstração `OcrService`/`TesseractOcrService` (`modules/images/ocr/`) para trocar de provedor sem mexer no controller. Imagem enviada ao binário via stdin (nunca por caminho de arquivo), timeout de 30s, saída limitada a 5MB, erros do processo nunca expostos ao cliente.
- `downloadTextFile` (frontend, `utils/`): exporta um texto como arquivo `.txt` via Blob + link temporário.
- UI de OCR no frontend (`features/images/OcrForm`): upload de imagem, chama `POST /api/v1/images/ocr`, mostra o texto extraído com botões de copiar e baixar `.txt` (primeiro uso real do `downloadTextFile`). `api.ts` ganha `apiPostFile()` (multipart/form-data via `FormData`).
- Juntar PDFs: `POST /api/v1/pdf/merge` (`@cantoo/pdf-lib` — ADR-009, fork ativamente mantido do `pdf-lib` original, que está sem release desde 2022). Validação por assinatura binária (`%PDF-`), mesmo padrão das imagens. Retorna o PDF resultante via `StreamableFile`.
- UI de "Juntar PDFs" (`features/pdf/PdfMergeForm`): seleciona múltiplos PDFs, envia para a API, baixa o resultado mesclado. `downloadBlob` (utils/) generaliza o download para qualquer Blob — `downloadTextFile` passa a usá-lo internamente. `api.ts` ganha `apiPostFilesForBlob()`.
- Selecionar páginas de PDF: `POST /api/v1/pdf/select-pages` — recebe um PDF + seleção no formato "1,3,5-7" (`parsePageSelection`, função pura), gera um novo PDF só com as páginas pedidas, na ordem informada (permite reordenar/repetir). UI (`features/pdf/PdfSelectPagesForm`) e `apiPostFileForBlob()` (1 arquivo + campos de texto extras no mesmo multipart).
- Imagem para PDF: `POST /api/v1/pdf/from-image` — incorpora JPEG/PNG em uma página A4, imagem escalada (sem ampliar) e centralizada. Apenas JPEG/PNG: `@cantoo/pdf-lib` não sabe incorporar WebP. UI (`features/pdf/ImageToPdfForm`).
- PDF para imagem: `POST /api/v1/pdf/to-image` (`pdftoppm`/poppler-utils — ADR-010), renderiza uma página como PNG. Diferente do Tesseract, `pdftoppm` não escreve em stdout — saída em arquivo temporário com nome aleatório (`os.tmpdir()` + `randomUUID()`), sempre apagado depois. UI (`features/pdf/PdfToImageForm`) com prévia da imagem.
- Comprimir PDF: `POST /api/v1/pdf/compress` (Ghostscript — ADR-011), presets `screen`/`ebook`/`printer`. Testado com PDFs reais: ~73-94% de redução de tamanho. UI (`features/pdf/PdfCompressForm`) mostra o percentual de redução usando `file.size`/`blob.size` no próprio cliente.
- Início da V0.4: `POST /api/v1/media/extract-audio` extrai a trilha de áudio de um vídeo (MP4/WebM) como MP3, via FFmpeg (já disponível no ambiente). Diferente do Ghostscript, o `ffmpeg` falha de forma limpa com vídeo corrompido — confirmado testando, sem precisar da validação extra que o compress do PDF exigiu. `detectVideoType`/`VideoSignatureValidator`: MP4 (box "ftyp" no offset 4) e WebM (assinatura EBML). Rota em `/media` (não `/video`), conforme já documentado em SKILL.md §19. UI (`features/video/ExtractAudioForm`) com player de áudio.
- Conversão de áudio: `POST /api/v1/audio/convert` (MP3/WAV/OGG/FLAC na entrada, MP3/WAV/OGG como destino, via FFmpeg). `detectAudioType`/`AudioSignatureValidator`: assinaturas ID3/frame-sync (MP3), RIFF+WAVE (WAV — mesma estrutura RIFF do WebP, container diferente), "OggS" (OGG), "fLaC" (FLAC). UI (`features/audio/ConvertAudioForm`) com player de áudio.
- Conversão de vídeo: `POST /api/v1/media/convert-video` (mp4/webm, 3 presets de qualidade mapeados para CRF de libx264/libvpx). Descoberta testando antes de implementar: o muxer padrão de MP4 não aceita stdout ("muxer does not support non seekable output") ao recodificar de verdade — resolvido com MP4 fragmentado (`-movflags frag_keyframe+empty_moov`), mantendo o padrão stdin/stdout do resto do projeto. Timeout de 300s (bem maior que as outras operações de mídia — transcodificação é pesada). UI (`features/video/ConvertVideoForm`) com player de vídeo e aviso de que a conversão pode demorar. Fecha o item "Conversões" da V0.4.

### Corrigido
- `AllExceptionsFilter` tratava `MulterError` (ex.: campo de upload com nome errado) como erro desconhecido e respondia `500`. `@nestjs/platform-express` só traduz esses erros para `HttpException` quando o texto da mensagem bate com o que ele espera, e isso diverge com o multer 2.4.0 instalado. Corrigido com um fallback explícito para `MulterError` → `400`.
- `PdfService.selectPages`: se `PDFDocument.load()` retornasse um documento corrompido sem lançar exceção, o erro real (`Cannot read properties of undefined`) só aparecia depois, em `getPageCount()` — e caía dentro do bloco que embrulha erros de `parsePageSelection`, vazando a mensagem interna da biblioteca como `BadRequestException` para o cliente. Corrigido isolando `load()`+`getPageCount()` no mesmo `try/catch`.
- `PdfService.toImage`: página fora do intervalo do PDF respondia `500` (o `pdftoppm` validava sozinho e qualquer falha dele virava erro genérico de servidor). Corrigido validando a página contra a contagem real do documento antes de chamar o `pdftoppm` — agora é `400`.
- `PdfService.compress`: `PDFDocument.load()` do pdf-lib não valida a estrutura do PDF sozinho — a checagem real só roda de forma preguiçosa ao acessar `.getPageCount()`/`.getPages()`. A validação inicial só chamava `load()` e descartava o resultado, deixando PDFs corrompidos passarem — e o Ghostscript também não detecta isso (sai com código 0 e produz um PDF em branco com a mensagem de erro dentro do próprio conteúdo, em vez de falhar). Corrigido chamando `doc.getPageCount()` logo após `load()`, no mesmo `try/catch`.
