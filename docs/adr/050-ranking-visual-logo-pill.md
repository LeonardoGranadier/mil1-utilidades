# ADR-050 — Ranking do dia: logo, pill de variação e "Ver todos"

**Status:** aceito

## Contexto

O usuário trouxe um print de referência (um app de corretora) mostrando uma lista "Mais buscados": logo do ativo, ticker, preço e a variação percentual numa pill colorida (verde/vermelha), com um botão "Ver todos" no fim. Perguntado se era pra redesenhar o Ranking do dia existente ou criar uma seção nova — respondeu que era o redesign do Ranking.

## Decisão

- **Logo por ativo**: a brapi.dev já retorna um campo `logo` em `/quote/list` (confirmado via `curl` antes de mexer no código — não estava mapeado). Adicionado `logoUrl: string | null` em `StockRankingEntry` (backend e frontend), populado a partir de `entry.logo ?? null`. Ativo sem logo cai num avatar-fallback circular com a primeira letra do ticker (mesmo espírito do `onError` já usado em `StockQuoteForm`, ADR-047, mas com fallback por item numa lista em vez de um único estado).
- **Pill de variação**: troca o texto colorido simples por uma pill arredondada com fundo translúcido verde/vermelho, mesma paleta de cor já usada (`#1a9c56`/`#c0392b`).
- **"Ver todos"**: a consulta continua pedindo 10 resultados por padrão; um botão "Ver todos" aparece só quando a primeira página veio cheia (10 itens) e refaz a consulta pedindo o limite máximo já existente no backend (20, ADR-048) sem introduzir paginação nova. Some sozinho quando a página já veio incompleta (ex.: poucas ações passam no filtro de volume de "maiores baixas") ou depois de expandir.

## Motivo

Puramente visual/UX — nenhuma mudança de fonte de dado, filtro de liquidez ou regra de negócio das ADR-047/048. O único campo novo na API (`logoUrl`) segue o mesmo padrão de nulidade já estabelecido em `StockQuote.logoUrl`.

## Verificação

2 testes novos de backend (mapeamento do `logo` da brapi.dev, e `logoUrl: null` quando ausente) + 4 de frontend (`StockRankingForm`: fallback de avatar ao errar o carregamento do logo, "Ver todos" aparece só com página cheia e expande de fato, "Ver todos" não aparece com menos de 10 resultados). Suíte completa: backend 235+71 (unit+e2e), frontend 594 testes (152 arquivos). `tsc`/lint dos dois lados limpos. Testado contra a API real (key de produção) num navegador real: logos carregando de verdade para "maiores altas"/"maiores baixas"/"mais negociadas", pill vermelha em "maiores baixas" (sem "Ver todos", só 7 ativos passam no filtro de volume nesse momento), "Ver todos" expandindo de 10 para 11 itens reais em "maiores altas" e desaparecendo depois.

## Consequências

- `docs/API.md` atualizado: `GET /utilities/ranking/:tipo` agora documenta `logoUrl` na resposta.
- Nenhuma mudança de contrato quebra consumidores existentes — `logoUrl` é um campo adicional, não uma renomeação.
