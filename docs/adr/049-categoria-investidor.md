# ADR-049 — Categoria própria "Investidor" com visão geral

**Status:** aceito

## Contexto

As 3 ferramentas de consulta B3 (cotação, comparador, ranking — ADR-047/048) viviam dentro de "Utilitários", grupo "Câmbio e rede", junto com conversor de moedas e localizador de IP. O usuário pediu para tirá-las dali e criar uma categoria própria "Investidor", com uma tela de entrada mostrando as 3 ferramentas como cards (ícones + descrição) em vez de abrir direto numa delas — comportamento diferente do padrão do site, onde abrir uma categoria sempre cai na primeira ferramenta dela (ADR-025).

## Decisão

- Nova categoria `investidor` em `tools.ts`, sem `groups` (só 4 ferramentas, lista simples já basta).
- Primeira ferramenta da categoria é `visao-geral`, um componente novo (`InvestorOverview`) que renderiza um card por ferramenta real (ícone, nome, subtítulo), linkando para `#investidor/<tool-id>`. Por ser a primeira do array, é o que abre por padrão ao entrar em "Investidor" — reaproveita o mecanismo existente (`category.tools[0]`) em vez de precisar de um caso especial em `App.tsx`.
- `cotacao-b3`, `comparador-b3`, `ranking-b3` movidos (mesmos `id`, ícone e subtítulo) de Utilitários para Investidor. Arquivos dos 3 componentes movidos de `features/utils/` para `features/investor/` (`git mv`, sem mudança de conteúdo).
- Utilitários perde os 3 IDs do grupo "Câmbio e rede", que fica só com conversor de moedas e localizador de IP.
- `InvestorOverview` resolve as ferramentas via `resolveToolRef(CATEGORIES, id)` (mesmo helper usado por `PopularToolsSection`, `FavoritesPanel` etc.) com uma lista de IDs escrita à mão, não "todo tool da categoria menos a visão geral" — deixa explícito quais ferramentas aparecem ali e em que ordem.

## Motivo

Puramente uma reorganização de navegação — nenhuma mudança de comportamento das 3 ferramentas em si, nenhum dado pessoal ou carteira envolvidos (restrição reafirmada pelo usuário no ADR-048 continua valendo). O CSS da nova tela reaproveita o mesmo padrão de card claro sobre fundo escuro cósmico já validado em `PopularToolsSection` (ADR-044), evitando o erro de tema cometido uma vez no ADR-042 (cor de zona clara usada numa zona escura).

## Verificação

1 arquivo de teste novo (`InvestorOverview.spec.tsx`, 3 asserts — cada card linka para o hash certo). Suíte completa do frontend: 152 arquivos, 591 testes, todos passando. `tsc --noEmit` e `oxlint` limpos. Verificado num navegador real (Playwright, `vite` dev server): a categoria "Investidor" aparece no menu principal e no dropdown (lista simples, 4 itens com ícone); abrir `#investidor/visao-geral` mostra os 3 cards; clicar num card navega pro hash certo (`#investidor/cotacao-b3`); `#utilitarios/...` não lista mais "Cotação de ações e FIIs", "Comparador de ações e FIIs" nem "Ranking do dia" em nenhum texto da página.

## Consequências

- `SKILL.md` §107.5 ("Mil1 Investidor") atualizado: as 3 ferramentas agora vivem em categoria própria "Investidor", não mais dentro de Utilitários. Módulo completo (carteira, watchlist, alertas) continua parado, sem mudança de escopo.
- Grupo "Câmbio e rede" (Utilitários) volta a ter só 2 ferramentas (conversor de moedas, localizador de IP) — mantido mesmo com poucos itens porque agrupa por tema, não por tamanho.
- Qualquer ferramenta nova de consulta B3 no futuro entra direto em `investidor` (e, se fizer sentido, na lista de cards de `InvestorOverview`), não mais em Utilitários.
