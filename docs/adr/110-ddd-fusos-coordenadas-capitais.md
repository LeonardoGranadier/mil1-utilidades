# ADR-110 — DDD, fusos horários, coordenadas e quiz de capitais

**Status:** aceito

## Contexto

As quatro ferramentas que faltavam do primeiro lote da triagem (SKILL §108). A lista sugeria a BrasilAPI para o DDD.

## Decisão

- **Nenhuma chama API.** Funcionam sem internet depois de abertas e não enviam nada.
- **DDD na lista de cidades do ADR-106.** Em 12 códigos comparados com a BrasilAPI em 2026-12-26, as cidades foram as mesmas, fora a grafia de alguns nomes e 3 cidades que faltavam lá. Assim a busca também vai da cidade para o DDD, e o telefone digitado não sai do navegador.
- **Fusos pelo `Intl` do navegador**, que já conhece o horário de verão. A lista de cidades é nossa, com nomes nos dois idiomas.
- **UTM pelas séries de Krüger, em WGS84**, sem biblioteca. O hemisfério é um campo próprio: em "23S", o S pode ser "sul" ou a faixa S, que fica no hemisfério norte.
- **Quiz de capitais sem respostas entregues** pelo nome do país ou estado, e sem Israel, cuja capital é disputada (o IBGE informa Tel Aviv).

## Consequência

Um DDD novo ou uma mudança de área exige rodar `scripts/build-cities.mjs` outra vez. Regras novas de horário de verão dependem da atualização do navegador.
