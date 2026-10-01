# ADR-067 — Tradução EN do nome/subtítulo das ~90 ferramentas (fora do formulário)

**Status:** aceito

## Contexto

Com o SEO (ADR-065/066) fechado, usuário pediu pra continuar o item ainda pendente do backlog: traduzir o conteúdo das ~90 ferramentas pra EN (deferido explicitamente no ADR-064, que só cobriu o "chrome" fixo e os nomes de categoria).

Pesquisa feita antes de qualquer código: "traduzir o conteúdo das ferramentas" na verdade engloba dois trabalhos de tamanho bem diferente —

1. **O nome/subtítulo de cada ferramenta** — texto que aparece *fora* dela (menu de categoria, busca global, diretório da home, favoritos, histórico). São só 90 pares curtos de string (`tools.ts`), tradução é essencialmente trabalho de dados.
2. **O texto de dentro do formulário de cada ferramenta** (labels de campo, botões, mensagens de erro, texto de resultado) — exige abrir e editar cada um dos 90 arquivos de componente individualmente, uma ordem de grandeza maior de trabalho.

Esta ADR cobre só o item 1. O item 2 fica para rodadas futuras, delimitadas por categoria (1 a 19 ferramentas por vez) — registrado explicitamente como não feito ainda, não um esquecimento.

## Decisão

**Infraestrutura de idioma virou Context, substituindo o hook simples do ADR-064** (`frontend/src/context/languageContextCore.ts` + `LanguageContext.tsx`/`LanguageProvider`, envolvendo `<App />` em `main.tsx`) — pré-requisito necessário pra isto escalar: antes (ADR-064), cada chamada de `useLanguage()` tinha seu próprio estado local, e só funcionava porque `App.tsx` repassava `language` via prop pra cada componente de chrome. Com a tradução de conteúdo começando a valer dentro de componentes que `App.tsx` nunca passa prop nenhuma (`ActiveComponent`, o componente da ferramenta ativa), um Context compartilhado é o que permite qualquer ferramenta futura (rodadas do item 2) consumir o idioma atual direto, sem precisar que `App.tsx` saiba disso. Os 8 componentes de chrome já traduzidos (ADR-064) foram migrados de prop pra `useLanguage()` direto, unificando num só padrão em vez de deixar dois convivendo.

**`frontend/src/utils/toolTranslations.ts`** — dicionário `TOOL_TRANSLATIONS: Record<"categoria/ferramenta", { label, subtitle }>`, mesma chave já usada por favoritos/histórico/rotas. Só guarda EN (PT já é `tools.ts`, fonte única de verdade) — `translateToolLabel`/`translateToolSubtitle` retornam o original em PT quando `language === 'pt'` ou quando a chave não existe (rede de segurança). Teste de completude (`toolTranslations.spec.ts`) garante as 90 entradas batendo exatamente com `CATEGORIES` — pega both um nome de ferramenta esquecido e uma chave com erro de digitação.

Toda exibição de nome/subtítulo de ferramenta fora do próprio formulário foi trocada pra usar essas funções: nav de categoria (dropdown desktop + menu mobile), resultado da busca global, diretório da home (ADR-063), painéis de favoritos/histórico, "Ferramentas populares" (404), e o título/subtítulo grande da ferramenta ativa (`.tool-spotlight`).

**Dois achados reais corrigidos na mesma rodada, verificados num navegador de verdade** (não descobertos até testar manualmente, nenhum teste automatizado os cobria):
- **Busca global não encontrava nada buscando em inglês** ("compress" não achava "Compress PDF") — `searchTools()` buscava sempre contra o texto original em PT do índice, independente do idioma ativo. Corrigido: `searchTools(index, query, language)` agora busca contra o texto *traduzido* (rótulo/categoria/subtítulo), consistente com o que a UI mostra.
- **Tempo relativo do histórico ("agora", "há 5 min") continuava em PT mesmo em EN** — `formatRelativeTime()` nunca tinha ganhado um parâmetro de idioma no ADR-064 (lacuna do chrome, não currently coberta por `toolTranslations.ts`, já que não é conteúdo de uma ferramenta específica). Corrigido com um terceiro parâmetro opcional (`language: Language = 'pt'`).

## Motivo

Separar "nome/subtítulo" (item 1) de "formulário inteiro" (item 2) permite entregar uma fatia completa e coerente agora — toda navegação/busca/listagem do site passa a funcionar em inglês de verdade — sem se comprometer com a rodada de 90 arquivos de uma vez só (`CLAUDE.md`: "não implemente tudo de uma vez"). A troca pra Context em vez de manter prop-drilling evita que cada rodada futura do item 2 precise coordenar uma mudança em `App.tsx`/`ActiveComponent` só pra repassar `language` — cada ferramenta vai poder chamar `useLanguage()` direto quando chegar sua vez.

## Verificação

- `tsc --noEmit`/`oxlint`: limpos (zero warning, inclusive o de fast-refresh do Context — resolvido separando o objeto `createContext`/hook num arquivo `.ts` puro do componente `LanguageProvider` num `.tsx`; nomeado `languageContextCore.ts`, não `languageContext.ts`, para não colidir por maiúscula/minúscula com `LanguageContext.tsx` num sistema de arquivos case-insensitive como macOS/Windows).
- Suíte completa: **675/675 testes passando** em 170 arquivos (antes: 665/169 — 10 novos: `toolTranslations.spec.ts` com teste de completude das 90 entradas, `LanguageContext.spec.tsx`, mais testes de EN em `toolSearch.spec.ts`/`formatRelativeTime.spec.ts`/`App.spec.tsx`). `App.spec.tsx` precisou de um ajuste real: o teste do toggle de idioma renderizava `<App />` sem `<LanguageProvider>` — passava porque `useLanguage()` sem provedor cai no valor padrão (PT, `setLanguage` um no-op), então o clique no botão EN não fazia nada e o teste não notava (só pegou o problema ao rodar a suíte depois da migração pra Context, exatamente o cenário que motivou a mudança). Corrigido com um helper `renderApp()` que envolve `<App />` em `<LanguageProvider>`, igual `main.tsx` faz de verdade.
- Verificado num navegador real (Playwright): diretório da home inteiro, resultado de busca, painéis de favoritos/histórico e o título da ferramenta ativa todos com nome/subtítulo corretos em inglês ao trocar o idioma; busca por "compress" encontra "Compress PDF"/"Convert/compress image"; histórico mostra "now"/"Xh ago" em vez de "agora"/"há Xh".

## Consequências

- Toda navegação/busca/listagem do catálogo (menu, busca, diretório, favoritos, histórico, título da ferramenta aberta) funciona em inglês de verdade agora — não só o chrome fixo e os nomes de categoria (ADR-064).
- **O texto de dentro do formulário de cada uma das ~90 ferramentas continua só em português** — labels de campo, botões, mensagens de erro, texto de resultado. Isso é o item 2, deliberadamente fora de escopo aqui, fica pra rodadas futuras por categoria.
- Os rótulos de subgrupo dentro dos menus de categoria (ex.: "CONVERTER"/"EDITAR" dentro do dropdown de PDF) também continuam só em PT — mesma decisão já tomada no ADR-064, não mudou aqui.
- Qualquer ferramenta nova adicionada a `tools.ts` precisa de uma entrada correspondente em `TOOL_TRANSLATIONS` pra aparecer traduzida — o teste de completude falha imediatamente se isso for esquecido.
- A migração do hook pra Context é a base que toda tradução futura de dentro-do-formulário (item 2) vai usar: cada componente de ferramenta, quando chegar sua vez, só precisa chamar `useLanguage()` — nenhuma mudança em `App.tsx` necessária.
