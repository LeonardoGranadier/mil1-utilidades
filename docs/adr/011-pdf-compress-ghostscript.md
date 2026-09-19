# ADR-011 — Ghostscript para comprimir PDF

**Status:** aceito

## Contexto

`POST /api/v1/pdf/compress` (V0.3) precisa reduzir o tamanho de um PDF — como PDF→imagem (ADR-010), isso exige recomprimir/reamostrar imagens embutidas, não é manipulação de estrutura (`@cantoo/pdf-lib` não faz isso).

## Decisão

Ghostscript (binário `gs`), já disponível neste ambiente. Mesmo padrão de processo filho seguro do Tesseract/poppler.

## Motivo

- Ferramenta padrão para essa tarefa (`gs -sDEVICE=pdfwrite`), presets prontos (`-dPDFSETTINGS=/screen|/ebook|/printer`) sem precisar reinventar a lógica de reamostragem.
- Já instalado neste ambiente — sem custo adicional de setup.
- Diferente do `pdftoppm`, o `gs` aceita `-sOutputFile=-` (stdout) normalmente — confirmado testando. O padrão fica igual ao do Tesseract: entrada e saída por stdin/stdout, sem tocar o disco.
- Testado com um PDF de imagem "ruidosa" (pior caso para compressão) em 300dpi: 1,3MB → 348KB (~74% menor) com o preset `/ebook`.

## Consequências

- Expõe um parâmetro `quality` opcional (`screen` | `ebook` | `printer`, padrão `ebook`) mapeado direto para os presets do Ghostscript — sem inventar uma escala própria.
- `screen` (72dpi) é o mais agressivo (arquivo menor, mais perda de qualidade), `printer` (300dpi) o mais conservador.
- Timeout e limite de saída aplicados na chamada do processo, mesmo padrão do OCR/PDF→imagem.
- PDFs protegidos por senha ou já otimizados podem não comprimir mais (ou até crescer ligeiramente) — comportamento esperado do Ghostscript, não um bug.
