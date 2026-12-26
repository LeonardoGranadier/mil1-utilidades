# ADR-124 — Entrada dos programas externos

**Status:** aceito

## Contexto

Ao cortar um vídeo ou extrair um frame, o `ffmpeg` termina assim que tem o trecho pedido, sem ler o resto da entrada. A escrita que sobrava falhava com EPIPE, um evento de erro que ninguém escutava, e isso encerrava o processo do servidor inteiro. Bastava um vídeo comum de 625 KB. Os mesmos 12 pontos de chamada (vídeo, áudio, PDF, OCR) tinham o problema. Não há sinal dele nos registros dos 12 deploys anteriores à correção.

## Decisão

- `common/process/send-input.ts` é o único ponto que escreve na entrada padrão de um programa externo. Ele cobre o caso de o programa terminar sem ler a entrada inteira.
- Quem decide se a operação deu certo continua sendo o código de saída do programa.
