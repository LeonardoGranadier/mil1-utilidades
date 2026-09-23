# ADR-027 — Converter HEIC para JPEG/PNG via `heic-convert` (WASM, sem binário de sistema)

**Status:** aceito

## Contexto

Sexta e última das 6 ferramentas novas pedidas pelo usuário junto com a reorganização da navegação em menu suspenso (ADR-025, revisão de 2026-09-23): "HEIC → JPEG/PNG" — fotos tiradas em iPhone vêm nesse formato, e a maioria dos apps/sites não abre HEIC diretamente.

Diferente das outras ferramentas pesadas do projeto (Tesseract/OCR, FFmpeg/áudio-vídeo, Ghostscript/compressão de PDF, poppler-utils/PDF-para-imagem, whisper.cpp/transcrição), decodificar HEIC não tem uma opção de binário de sistema tão simples: `libheif` (a implementação de referência) normalmente exige compilar da fonte ou instalar um pacote de sistema nem sempre disponível/atualizado nas distros usadas em produção (Railway).

## Decisão

Usar `heic-convert` (que embrulha `heic-decode`, que por sua vez embrulha `libheif-js`) — uma build do libheif compilada para **WASM via Emscripten**, publicada como pacote npm puro, sem nenhuma dependência de binário nativo ou de sistema.

- `convertHeicImage()` (`backend/src/modules/images/convert-heic-image.ts`): função fininha, só chama `convert({ buffer, format, quality: 0.85 })`.
- `ImagesHeicQueueService` (`backend/src/modules/images/images-heic-queue.service.ts`): generaliza a mesma infraestrutura de fila (`HeavyFileJobQueue`, ADR-020) usada pelas outras 6 ferramentas pesadas — mesmo a conversão em si não rodando um processo filho (o WASM roda dentro do próprio worker do BullMQ), o tempo medido (0,4-4s por imagem) é alto o bastante para não bloquear a requisição HTTP.
- Endpoint `POST /api/v1/images/heic-to-image` (formato `jpeg`/`png` via `HeicToImageDto`) + `GET .../:jobId` (status) + `GET .../:jobId/result` (stream do arquivo) — mesmo trio de rotas de qualquer ferramenta de resultado-arquivo (ex.: `pdf/to-image`).
- Validação de upload por **assinatura binária real**, não extensão/mimetype declarado (mesmo princípio de `ImageSignatureValidator`, SKILL.md §68): `detectImageType()` (`backend/src/common/validators/detect-image-type.ts`) reconhece HEIC verificando a caixa ISOBMFF `ftyp` (offset 4) e sua *major brand* (offset 8-11) contra uma lista específica de marcas HEIC (`heic`, `heix`, `hevc`, `hevx`, `heim`, `heis`, `hevm`, `hevs`) — deliberadamente **sem** incluir `mif1`/`msf1`, marcas HEIF genéricas usadas por outros formatos além de HEIC.

## Motivo

- **WASM puro evita todo o problema de binário de sistema em produção**: confirmado via `npm view heic-convert`/`heic-decode`/`libheif-js` que nenhum dos três declara `"type": "module"` conflitante nem bindings nativos — pacotes CJS, compatíveis com o mesmo padrão de interop já usado para `jszip` neste projeto ESM. Não precisa de `apt install` nenhum no Dockerfile/Railway, ao contrário de Ghostscript/poppler-utils/Tesseract/FFmpeg/whisper.cpp.
- **Fila assíncrona, não endpoint síncrono**: decidido por **tempo medido de verdade** (0,4-4s por imagem testando), não por suposição — mesmo critério usado para toda ferramenta pesada do projeto. As operações de `@cantoo/pdf-lib` (girar, marca d'água, numeração, proteger, desbloquear) ficaram síncronas por serem rápidas o bastante; esta não.

### Bug real encontrado testando ao vivo: detecção de HEIC só pela *major brand* rejeitava um HEIC legítimo

A implementação original de `detectImageType()` só verificava a *major brand* (offset 8-11) do `ftyp`. Testando de ponta a ponta contra um servidor real com o arquivo de exemplo oficial do libheif (`test/fixtures/sample-image.heic`), a própria ferramenta rejeitou o arquivo com 400 — mesmo sendo um HEIC genuíno.

Causa raiz: esse arquivo declara *major brand* `mif1` (HEIF genérico) e só lista `heic` entre as *compatible brands* que vêm depois no mesmo box (offset 16 em diante) — um padrão real usado por encoders que não são da Apple (o `x265`/libheif de referência incluso). Corrigido escaneando também as *compatible brands*, respeitando o tamanho do box declarado no offset 0 (para não estourar o buffer nem voltar a aceitar o caso "`mif1` sozinho, sem nenhuma marca HEIC" que o teste original já cobria). Teste novo adicionado em `detect-image-type.spec.ts` reproduzindo exatamente esse layout de bytes.

Sem o teste de ponta a ponta contra um servidor real (em vez de só os testes unitários, que usavam bytes construídos à mão e não pegaram esse caso), essa ferramenta teria ido para produção rejeitando um HEIC de origem legítima — lição reforçada de ADR-026 ("auditoria estática não substitui rodar contra um ambiente limpo").

### Proveniência do arquivo de teste

`test/fixtures/sample-image.heic` é uma cópia do `examples/example.heic` do próprio repositório oficial `strukturag/libheif` (LGPL-3.0/MIT) — a implementação de referência do formato. Um outro arquivo de exemplo, de um repositório de terceiros com licença MIT no código mas cujo próprio README admite não saber a origem exata das imagens de amostra, foi testado com sucesso mas descartado deliberadamente por essa incerteza de proveniência antes de ser commitado ao projeto.

## Consequências

- **Nenhuma dependência de sistema nova** para instalar em produção — ao contrário de toda outra ferramenta pesada do projeto.
- **`HEIC_TO_IMAGE_QUEUE_CONCURRENCY`** nova variável opcional (`.env.example`), padrão 3 (mesmo padrão-base das filas "leves", já que 0,4-4s por imagem é bem mais rápido que vídeo/transcrição).
- Mesma limitação de todas as filas (ADR-020): resultado não sobrevive a um restart do processo Nest.
- Frontend (`HeicToImageForm.tsx`) segue o mesmo padrão de polling assíncrono do `PdfToImageForm` (ADR-020), registrado na categoria "Imagens" em `tools.ts`.
