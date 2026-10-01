# ADR-064 — Infraestrutura de i18n (PT/EN) para o "chrome" fixo do site

**Status:** aceito

## Contexto

Continuação do pedido original do usuário (print do 123apps.com, mesmo pedido que originou o ADR-063): "colocar pt-en". Escopo já havia sido travado antes de qualquer código, via `AskUserQuestion`: preparar só a infraestrutura de tradução + toggle de idioma, traduzindo o texto fixo do site (cabeçalho, botões, painéis, 404), **sem** traduzir o conteúdo das ~90 ferramentas individuais (labels, subtítulos, formulários) — fica pra uma rodada futura.

Uma decisão real de escopo surgiu durante o planejamento desta rodada: os nomes das 9 categorias (Links, Imagens, PDF, etc.) aparecem tanto no menu de navegação quanto nos títulos do diretório da home (ADR-063) — eles contam como "chrome fixo" (estrutura de navegação) ou como "conteúdo" (vêm do mesmo `tools.ts` dos labels das ferramentas)? Perguntado via `AskUserQuestion`: usuário escolheu traduzir as categorias agora. Os rótulos de subgrupo dentro dos menus suspensos (ex.: "Converter"/"Editar"/"Extrair" dentro de Imagens) **não** foram incluídos nessa decisão — ficam só em PT por enquanto, tratados como um nível mais próximo do conteúdo do catálogo.

## Decisão

Nenhuma biblioteca de i18n instalada — mesmo padrão já estabelecido no projeto para preferências persistidas (favoritos/histórico, ADR-039):

- `utils/i18n.ts` — tipo `Language` (`'pt' | 'en'`), `getLanguage()`/`setLanguage()` (persistência em `localStorage`, chave `mil1:language`, `try/catch` silencioso), o dicionário `TRANSLATIONS` (um objeto `Translations` por idioma, chaves explícitas pt+en lado a lado — sem motor de interpolação/plural, só strings e algumas funções `(valor) => string` pros poucos casos com uma variável no meio, como "Remover X dos favoritos") e `translateCategoryLabel(language, categoryId, fallback)`.
- `hooks/useLanguage.ts` — camada reativa fina sobre `utils/i18n.ts`, mesmo molde do `useFavorites`: `{ language, setLanguage, t }`, onde `t` já é o dicionário do idioma atual (`TRANSLATIONS[language]`).
- `components/LanguageToggle.tsx` — dois botões PT/EN (`aria-pressed`), renderizado tanto no cabeçalho desktop (`site-header-right`, ao lado do status da API) quanto no menu lateral mobile (`mobile-menu-panels`).
- Prop `language?: Language` (default `'pt'`) adicionada a todo componente com texto fixo: `SearchBar`, `FavoritesPanel`, `HistoryPanel`, `AccountMenu`, `FavoriteToggleButton`, `NotFoundView`, `AllToolsDirectory`, `PopularToolsSection`. O default `'pt'` evita precisar atualizar as specs existentes desses componentes (que continuam chamando sem a prop, testando o comportamento em PT, byte-idêntico ao texto hardcoded de antes).
- `App.tsx` passa `language={language}` pra todos eles e traduz diretamente seus próprios textos fixos (nav, aria-labels do menu mobile, status da API).

## Motivo

Seguir o padrão já validado (lógica pura em `utils/` + hook fino em `hooks/`) em vez de introduzir uma biblioteca de i18n (`react-i18next`, `formatjs`, etc.) — o site tem um volume pequeno e estático de strings de chrome (não centenas de textos dinâmicos nem plural/formatação de data complexa), então uma dependência nova não se paga ainda. Fácil de trocar por uma biblioteca de verdade depois, se o escopo crescer (ex.: quando entrar a tradução das ~90 ferramentas).

## Verificação

- `tsc --noEmit` e `oxlint`: limpos.
- Suíte completa do frontend: **652/652 testes passando** em 167 arquivos (antes: 641/164 — 11 testes novos: `utils/i18n.spec.ts`, `hooks/useLanguage.spec.ts`, `components/LanguageToggle.spec.tsx`, mais um teste de integração novo em `App.spec.tsx` cobrindo o toggle ponta a ponta). Nenhuma spec existente precisou mudar (prop opcional com default `'pt'`).
- Verificado num navegador real (Playwright): trocar pra EN traduz hero/subtítulo da home, os 9 títulos de categoria, o cabeçalho (Favorites/History/Sign in with Google/API status) — confirmado que o conteúdo de uma ferramenta aberta (`#links/encurtar`) continua "Encurtar link" mesmo com `language=en`, confirmando o limite de escopo. Escolha persiste depois de um reload real da página (não só em memória). Achado real durante essa verificação: no menu lateral mobile, o novo `LanguageToggle` ficava cortado pela borda do painel estreito (`min(300px, 85vw)`) quando o usuário está deslogado, porque o botão "Entrar com Google" já ocupava quase toda a linha ao lado dos ícones de Favoritos/Histórico — corrigido com `flex-wrap: wrap` em `.mobile-menu-panels`, fazendo o toggle quebrar pra uma segunda linha em vez de estourar a largura do painel.

## Consequências

- O site agora troca de idioma de verdade pro "chrome" fixo (cabeçalho, painéis, 404, categorias), com a escolha persistida em `localStorage` (mesmo padrão de favoritos/histórico) — default `'pt'` quando não há nada salvo ou o valor salvo é inválido.
- O conteúdo das ~90 ferramentas (labels, subtítulos, textos de formulário, instruções) e os rótulos de subgrupo dentro dos menus suspensos de categoria continuam só em português — tradução desse conteúdo é um escopo maior (cada ferramenta tem seu próprio texto de UI) e fica para uma rodada futura separada, por decisão explícita do usuário.
- Qualquer novo texto fixo de chrome adicionado depois precisa ganhar uma chave em `TRANSLATIONS` (pt **e** en) em vez de ser hardcoded — se um componente de chrome for criado sem isso, ele simplesmente não vai reagir ao toggle de idioma.
