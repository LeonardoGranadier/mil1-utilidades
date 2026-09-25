# ADR-044 — Seção "Ferramentas populares" na home

**Status:** aceito

## Contexto

Último item do `SKILL.md` §107.2 — inspirado pela seção "🔥 Mais usadas" de um prompt externo (GPT), mas com escopo bem mais contido: só a seção de destaque, não a reformulação completa de home page que o prompt original descrevia (hero, campo de busca em linguagem natural, "como funciona" etc. — esses ficam de fora, sem pedido explícito do usuário pra eles).

## Decisão

- Nova seção "⭐ Ferramentas populares" aparece **só na "home"** — definida como hash vazio (carga inicial da página, ou depois de clicar na marca "Mil1 Utilidades" no cabeçalho, que virou um link de volta pra esse estado). Assim que o usuário navega pra qualquer ferramenta (mesmo a padrão, `#links/encurtar`), a seção some — mesmo princípio de "aparece só até você fazer algo" já usado em outras partes do site.
- Lista de 8 ferramentas **curada à mão** com o usuário, uma por categoria: Encurtar link, Comprimir PDF, Converter/comprimir imagem, Gerador de QR Code, Gerador de senha, Formatar/validar JSON, Calculadora de porcentagem, Pomodoro.
- Grade de cards (ícone + nome + categoria), cada um um link direto pro hash da ferramenta.

## Motivo

### Curadoria manual, não calculada por uso real

O site não tem nenhum tipo de analytics/rastreamento — decisão de privacidade deliberada e já publicada (ADR-024, `docs/PRIVACY.md`; reafirmada na triagem do §107.4 desta mesma sessão, que classificou "analytics" como algo que reabriria essa decisão, não um item livre). Calcular "populares" de verdade exigiria justamente esse rastreamento. A lista fica hardcoded (`POPULAR_TOOL_IDS` em `PopularToolsSection.tsx`), escolhida com o usuário, atualizável à mão quando fizer sentido — sem fingir que é dado real de uso.

### "Home" é só ausência de hash, não uma tela nova

A alternativa mais ambiciosa — criar um estado de "página inicial" de verdade, separado da視ualização de ferramenta — exigiria uma máquina de estados nova em `App.tsx` (separando "visualização de ferramenta" de "visualização de home") e mudaria o comportamento padrão de carregar a página (hoje sempre cai direto na primeira ferramenta, `#links/encurtar`, desde o ADR-025). Em vez disso, a seção de populares só se soma por cima da ferramenta padrão quando o hash está vazio — ninguém perde a ferramenta que já esperava ver, ganha só uma vitrine extra em cima dela.

### Marca do cabeçalho vira link

Sem um jeito de voltar pro estado "hash vazio" depois de navegar pra qualquer ferramenta, a seção de populares só apareceria uma vez (na primeira visita) e nunca mais — recarregar a página funcionaria, mas não é uma ação natural. A marca "Mil1 Utilidades" (antes só texto/imagem estática) virou um link (`href="#"`) — convenção comum da web, baixo risco, resolve o problema de descoberta sem introduzir nada novo na navegação.

## Verificação

2 testes de componente (`PopularToolsSection.spec.tsx`: renderiza um link por ferramenta curada com o hash certo; dispara `onNavigate` ao clicar, usado pra fechar o menu mobile). Um teste pré-existente de integração (`App.spec.tsx`) quebrou e foi corrigido: a busca global por "gerador de senha" agora encontra duas ocorrências do texto na tela (o card da home + o resultado do dropdown de busca) — corrigido filtrando o clique pelo resultado dentro do dropdown especificamente (`.closest('.global-search-results')`), não a primeira ocorrência genérica do texto. Suíte completa do frontend: 147 arquivos/578 testes. Verificado num navegador real (Chromium via Playwright) em 1280px e 375px: seção aparece na carga inicial, some ao navegar pra "Comprimir PDF", volta ao clicar na marca do cabeçalho, grade se adapta pra 2 colunas no mobile.

## Consequências

- `SKILL.md` §107.2 fica totalmente resolvido — nenhum item pendente nessa lista.
- Adicionar/remover uma ferramenta da vitrine é editar `POPULAR_TOOL_IDS` em `frontend/src/components/PopularToolsSection.tsx` — sem nenhuma outra mudança necessária.
