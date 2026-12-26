# ADR-122 — Limite na seleção de páginas de PDF

**Status:** aceito

## Problema

`parsePageSelection` montava a lista de páginas e só depois conferia se elas existiam. "1-999999999999" num PDF de 3 páginas esgotava a memória do processo. Como as rotas são públicas, qualquer pessoa podia derrubar o servidor com um pedido. Reproduzido localmente com memória limitada (o processo morre com "heap out of memory"). Não foi testado em produção antes da correção, de propósito.

## Decisão

- Começo e fim de cada intervalo são conferidos contra o total de páginas **antes** de montar a lista.
- Uma seleção aceita no máximo 2.000 páginas, ou o total do PDF se for maior: repetir um intervalo válido muitas vezes teria o mesmo efeito.
- Vale para `POST /pdf/select-pages` e para cada grupo de `POST /pdf/split`.
