# ADR-122 — Limite na seleção de páginas de PDF

**Status:** aceito

## Decisão

- Começo e fim de cada intervalo são conferidos contra o total de páginas antes de montar a lista.
- Uma seleção aceita no máximo 2.000 páginas, ou o total do PDF se for maior.
- Vale para `POST /pdf/select-pages` e para cada grupo de `POST /pdf/split`.
