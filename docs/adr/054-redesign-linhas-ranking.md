# ADR-054 — Redesign das linhas do Ranking do dia

**Status:** aceito

## Contexto

Usuário mandou um print do Ranking do dia (ADR-050) e pediu pra melhorar as "caixas" (as linhas de cada ativo). Perguntado o que exatamente melhorar (`AskUserQuestion`, múltipla escolha): confirmou os três pontos — virar cards separados (em vez de linhas com fio fino separando), mais contraste geral, e logo/ícone maior.

## Decisão

- **Cada linha vira um card próprio**: borda, sombra leve e cantos arredondados, com espaçamento (`gap: 8px`) entre eles em vez de `border-bottom` como separador. Removida a tinta lavanda de fundo do wrapper `.result` (não faz mais sentido com cards já tendo seu próprio fundo/sombra).
- **Logo maior**: de 32px pra 48px, com borda e sombra sutil pra dar mais peso — mesmo tratamento pro fallback de inicial (letra maior, 18px).
- **Mais contraste**: preço em negrito maior (14px→15px, 600→700), símbolo maior (15px), pill de variação com padding maior e cor mais escura/saturada (`#157a45`/`#a3311f` em vez de `#1a9c56`/`#c0392b`).

Este é o mesmo espírito visual do ADR-053 (mais definição/contraste, elementos como cards em vez de lista corrida), mas aplicado à zona *clara* em que este componente vive (o formulário da ferramenta é um card claro, diferente da zona cósmica escura da home) — decisão deliberada de **não** copiar o visual "vidro escuro" do ADR-053 aqui, que ficaria deslocado dentro de um card branco.

## Verificação

Testes existentes (`StockRankingForm.spec.tsx`, 6 testes) continuam passando sem alteração — estrutura semântica (símbolo, nome, preço, pill, "Ver todos") não mudou, só CSS e o tamanho do `<img>`. `tsc`/lint limpos. Verificado num navegador real (Playwright) com dados reais da API (10 ativos, ranking "mais negociadas"): logos reais carregando nos tamanhos maiores, cards com sombra visível separados uns dos outros, pills com contraste bem mais forte que antes.

## Consequências

- Nenhuma mudança de dado/comportamento — só visual, dentro do mesmo componente do ADR-050.
- Mesmo padrão (card por item, sombra, logo grande) pode ser reaproveitado se o Comparador (`StockComparisonForm`) ou outra lista do site precisar do mesmo tratamento no futuro.
