# ADR-008 — Tesseract (binário nativo) para OCR

**Status:** aceito

## Contexto

`POST /api/v1/images/ocr` (V0.2) precisa extrair texto de imagens. SKILL.md §7 exige uma abstração (`OcrService`) e §69 pede avaliar qualidade, português, imagens ruins, custo e latência antes de escolher.

Opções avaliadas com o usuário: Tesseract.js (WASM, só `npm install`), Tesseract nativo (binário via `apt`) e API paga na nuvem (Google Cloud Vision e afins).

## Decisão

Tesseract nativo (pacotes `tesseract-ocr`, `tesseract-ocr-por`, `tesseract-ocr-eng` via apt), invocado como processo filho a partir do `TesseractOcrService` (`modules/images/ocr/`), atrás da abstração `OcrService`.

## Motivo

- Melhor qualidade/velocidade que a versão WASM (tesseract.js), que roda mais devagar e com menos precisão em imagens ruidosas.
- Sem custo por uso e sem enviar imagens de usuários para um serviço externo (diferente da opção de API na nuvem).
- Suporta português e inglês nativamente (`-l por+eng`), sem depender de terceiros para essas duas línguas.

## Consequências

- Precisa de `sudo apt-get install tesseract-ocr tesseract-ocr-por tesseract-ocr-eng` no ambiente (dev e produção) — documentado no `README.md`. Diferente de dependências npm, não é instalado automaticamente por `npm install`.
- Imagem é enviada ao binário via **stdin** (`tesseract stdin stdout -l por+eng`), nunca por um caminho de arquivo — não existe nome/caminho vindo do usuário na linha de comando, então não há superfície de injeção de shell (AGENTS.md — nunca concatenar entrada bruta em comandos).
- `TesseractOcrService` aplica timeout (30s) e limite de saída (5MB) para evitar processamento infinito ou consumo de memória sem limite (SKILL.md §23/§59).
- Erros do processo (imagem corrompida, timeout etc.) nunca vazam `stderr`/detalhes internos ao cliente — só viram log interno; o cliente recebe uma mensagem genérica e segura.
- Qualidade do reconhecimento é a do Tesseract "out of the box": aceitável para texto limpo/impresso, degrada em imagens ruidosas, manuscritas ou com fontes decorativas. Se isso se mostrar insuficiente com uso real, a abstração `OcrService` permite trocar de provedor sem mexer no controller.
