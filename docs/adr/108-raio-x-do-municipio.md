# ADR-108 — Raio-x do município

**Status:** aceito

## Contexto

Primeira ferramenta do lote escolhido na triagem do terceiro prompt de ideias.

## Decisão

- **Busca única por nome ou código do IBGE**, feita no navegador sobre a lista do ADR-106, que passou a guardar o código. O componente `CitySearch` serve a outras ferramentas.
- **Três consultas independentes ao IBGE**: população, área e PIB; indicadores sociais; contorno. Se uma falhar, as outras continuam na tela.
- **Só indicadores recentes e compreensíveis.** O IDH ficou de fora (último dado de 2010), e também a "população ocupada", que passa de 100% em cidades com muita gente de fora, como Fernando de Noronha.
- **PIB por pessoa calculado pelo IBGE**, com população e PIB do mesmo ano, não por nós (ADR-105).

## Consequência

Municípios recém-criados, como Boa Esperança do Norte (MT), têm poucos dados e não têm contorno na API. A tela mostra "sem dado" e omite o mapa.
