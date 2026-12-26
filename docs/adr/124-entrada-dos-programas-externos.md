# ADR-124 — Entrada dos programas externos

**Status:** aceito

## Decisão

- `common/process/send-input.ts` é o único ponto que escreve na entrada padrão de um programa externo. Ele cobre o caso de o programa terminar sem ler a entrada inteira.
- Quem decide se a operação deu certo continua sendo o código de saída do programa.
