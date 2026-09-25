# ADR-048 — Comparador e Ranking de ações/FIIs

**Status:** aceito

## Contexto

Continuação direta do ADR-047: depois de ver "Cotação de ações e FIIs" no ar, o usuário confirmou que queria "consulta de preços, cotações e entre outros", explicitamente reforçando "nada de dados pessoais e carteiras". Pesquisado com o usuário quais outras consultas a mesma fonte (`brapi.dev`) suporta antes de propor qualquer coisa — confirmado via `curl` que dá pra consultar vários tickers numa chamada só (comparador) e pedir uma lista ordenada de ativos (ranking), ambos sem custo adicional no plano já usado.

## Decisão

Duas ferramentas novas, mesmo grupo "Câmbio e rede":

- **Comparador de ações e FIIs**: escolhe de 2 a 5 tickers, vê preço/variação/P/L lado a lado numa tabela. Reaproveita o mesmo endpoint de cotação da brapi.dev (`/quote/PETR4,VALE3,ITUB4`, lista separada por vírgula), sem chamada extra por ticker.
- **Ranking do dia**: maiores altas, maiores baixas ou mais negociadas, via `/quote/list` da brapi.dev. **Filtro de volume mínimo** (100 mil ações/dia) aplicado só pra "altas"/"baixas" — sem ele, o ranking por variação percentual pura é dominado por ações com liquidez irrisória (volumes de 1 a poucas dezenas de ações) que saltam dezenas de % sem significado real de mercado.

Ambas sem conta, carteira ou dado salvo — mesma confirmação explícita do usuário.

## Motivo

### Ranking sem filtro de volume seria dado enganoso, não só "menos polido"

Testado antes de decidir a implementação: pedir `/quote/list?sortBy=change&sortOrder=desc` sem mais nada devolve, nas primeiras posições, ações com volume de **1 a 100 unidades negociadas no dia** — tecnicamente "a maior alta %", mas sem nenhum significado prático (o preço pode ter mudado só porque uma única negociação isolada aconteceu). Ordenar por volume (mais negociadas), por outro lado, já naturalmente devolve nomes conhecidos e líquidos de verdade (ex.: BBAS3, PETR4, MGLU3) sem precisar de filtro nenhum. Aplicar um piso de volume só nos dois casos que precisam (`altas`/`baixas`) evita apresentar dado tecnicamente correto mas praticamente enganoso — o tipo de detalhe que só aparece testando com dado real, não simulado.

### `limite` pedido é menor que o lote buscado da API

Buscar exatamente `limite` itens da brapi.dev e filtrar depois deixaria o resultado final menor que o pedido sempre que algum item do lote fosse descartado pelo filtro de volume. Em vez disso, busca-se sempre um lote maior fixo (50) antes de filtrar e só então cortar pro `limite` de verdade pedido — trade-off simples (sempre a mesma chamada de 50 itens, mesmo pra pedir só 5) que evita a complexidade de paginar/repetir chamada quando o filtro descarta demais.

### Rota `/utilities/cotacoes` (plural), não `/utilities/cotacao/comparar`

Testado o próprio roteamento antes de escrever: o Express (por baixo do Nest) casa rotas na ordem em que são declaradas — `@Get('cotacao/:ticker')` já existente casaria `comparar` como se fosse um ticker, a menos que a rota literal fosse declarada antes dela no controller (frágil, dependeria de nunca reordenar acidentalmente). Uma rota plural e independente (`/cotacoes`) evita esse acoplamento de ordem por completo.

## Verificação

15 testes novos de backend (comparador: lista separada por vírgula, limites de 2-5 tickers, ticker inválido, nenhum resultado; ranking: tipo inválido, limite fora de 1-20, filtro de volume aplicado de verdade com dado que simula o achado real, `baixas` ordenando ascendente, `volume` sem filtro, corte pro `limite` pedido depois de filtrar) + 6 de frontend (comparador: adicionar/remover campos com limite 2-5, erro do backend; ranking: padrão "altas", troca pra "mais negociadas", erro do backend). Suíte completa: backend 234 testes (37 arquivos), frontend 590 testes (151 arquivos). `tsc`/lint dos dois lados limpos. Testado contra a API real com a key de produção: comparador com PETR4+VALE3+ITUB4, ranking "maiores altas" (confirmado só nomes com volume relevante, ex. SEQL3 com 1,4M de volume, não mais o ruído de ações com volume de poucas unidades) e "mais negociadas" (BBAS3/PETR4/MGLU3 no topo) — de ponta a ponta num navegador real.

## Consequências

- `fetchExternalJson` já tinha ganho o parâmetro de headers extras no ADR-047 — reaproveitado aqui sem mudança nenhuma.
- Grupo "Câmbio e rede" (Utilitários) chega a 5 ferramentas: conversor de moedas, localizador de IP, cotação, comparador e ranking.
- `SKILL.md` §107.5 ("Mil1 Investidor") continua com o mesmo status do ADR-047 — o módulo completo (carteira, watchlist, alertas) segue parado; estas são mais duas ferramentas de consulta pontual, não um passo em direção ao módulo completo.
