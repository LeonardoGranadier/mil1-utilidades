# Roadmap

Status: `[ ] planejado` · `[-] em andamento` · `[x] concluído`

## V0.1 — Fundação
- [x] Git
- [x] NestJS + TypeScript
- [x] React + TypeScript
- [x] `.env.example`
- [x] `GET /api/v1/health`
- [x] frontend ↔ API
- [x] erros iniciais

## V0.2
- [x] Encurtador (API + UI)
- [x] Upload seguro (`POST /api/v1/images/upload`, validação por magic bytes)
- [x] OCR (`POST /api/v1/images/ocr`, Tesseract nativo — ADR-008)
- [x] TXT (`downloadTextFile` conectado à UI de OCR)

## V0.3
- [x] Juntar PDF (API + UI, `POST /api/v1/pdf/merge` — ADR-009)
- [x] Selecionar páginas (API + UI, `POST /api/v1/pdf/select-pages`)
- [ ] Separar PDF em múltiplos arquivos (avaliar depois — select-pages já cobre extrair/reordenar em 1 PDF; separar em N arquivos exigiria retornar um .zip)
- [x] Comprimir PDF (API + UI, `POST /api/v1/pdf/compress` — Ghostscript, ADR-011)
- [x] Imagem → PDF (API + UI, `POST /api/v1/pdf/from-image` — apenas JPEG/PNG)
- [x] PDF → imagem (API + UI, `POST /api/v1/pdf/to-image` — poppler-utils, ADR-010)

## V0.4
- [x] FFmpeg (já disponível no ambiente, sem setup adicional)
- [x] Vídeo → áudio (API + UI, `POST /api/v1/media/extract-audio`)
- [x] Conversões (API + UI: áudio `POST /api/v1/audio/convert` mp3/wav/ogg; vídeo `POST /api/v1/media/convert-video` mp4/webm + qualidade)
- [x] Áudio → texto (API + UI, `POST /api/v1/audio/transcribe` — whisper.cpp local, ADR-012)
- [x] Revisão pré-produção (SKILL.md §41): timeout, limite de tamanho e limpeza de temporários já cobertos por operação; limitador de concorrência em processo adicionado (`HeavyJobLimiterInterceptor`, ADR-013)

## Depois
- [ ] Infraestrutura conforme necessidade
- [ ] Contas se justificadas
- [ ] Web pública
- [ ] Mobile
