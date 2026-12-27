# ADR-136 — Modo offline pronto mais rápido

- **Status:** aceito
- **Data:** 2026-12-27

## Contexto

Depois do ADR-135, o modo offline (ADR-046) passou de 111 para 310 arquivos. O Workbox baixa um de cada vez, e a primeira instalação levava 69 segundos no site real. Quem saía antes ficava sem o modo offline completo.

## Decisão

- **Arquivos adiantados em paralelo:** `sw-warm.js`, gerado por `prerender-seo.mjs`, baixa 6 por vez, com prioridade baixa, assim que a instalação começa. O Workbox encontra os arquivos no cache do navegador, que agora é longo (ADR-135). Se o adiantamento falhar, ele baixa normalmente.
- **Arquivos continuam separados.** Todas as formas testadas de agrupar os módulos pequenos aumentavam bastante o que alguma página baixa. Juntar todo o CSS deixaria o modo offline 6 segundos mais rápido, mas atrasava o texto das páginas de ferramenta de 0,6 para 1,0 segundo no celular.

## Consequências

- No teste com 200 ms de demora por arquivo, a instalação caiu de 66 para 25 segundos, sem mudar a velocidade das páginas.
- O build para com erro se o formato do `sw.js` mudar e a lista ficar vazia.
