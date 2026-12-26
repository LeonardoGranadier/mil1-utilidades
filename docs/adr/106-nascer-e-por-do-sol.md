# ADR-106 — Nascer e pôr do sol

**Status:** aceito

## Contexto

Quinto pacote da categoria Geografia. Existem APIs de horário do sol, mas a conta é conhecida e cabe no navegador.

## Decisão

- **Cálculo próprio** com as equações da NOAA, em `frontend/src/utils/sunTimes.ts`. Comparado em 2026-12-26 com o Observatório Naval dos EUA: em 75 horários (5 cidades, 3 datas), a maior diferença foi de 1 minuto.
- **Cidades guardadas no site**, geradas por `frontend/scripts/build-cities.mjs`: coordenadas e fusos de `kelvins/municipios-brasileiros` (MIT), nomes do IBGE. São cerca de 80 KB comprimidos (com o código do IBGE, desde o ADR-108), baixados só nas ferramentas que usam cidades.
- **Coordenada da sede, não o centroide do IBGE.** Em municípios enormes, como Altamira, o centroide fica a centenas de quilômetros da cidade.
- **Fuso fixo por município**, incluindo o oeste do Amazonas e Fernando de Noronha.

## Consequência

Não considera horário de verão, por isso as datas começam em 2020. Se ele voltar, ou se um fuso mudar, é preciso ajustar os dados e o cálculo.
