# ADR-038 — Busca global de ferramentas

**Status:** aceito

## Contexto

Quinto item do backlog do `SKILL.md` §106.1 (triagem do prompt externo, 2026-09-23) — com o catálogo em ~74 ferramentas em 8 categorias, navegar só por menu (suspenso no desktop, lateral no mobile) já exige saber em qual categoria uma ferramenta está. O próprio prompt original já sugeria isso ("sistema de busca de ferramentas", §6).

## Decisão

Componente novo `components/SearchBar.tsx`, reaproveitado em 2 lugares:

- **Cabeçalho** (telas largas, `≥720px`) — ao lado da navegação por categoria.
- **Menu lateral** (telas estreitas, `<720px`) — dentro do mesmo painel que já existe (ADR-025, revisão do menu hambúrguer), fecha o menu ao selecionar.

Busca por substring simples (não fuzzy matching/Levenshtein — não é necessário pro tamanho do catálogo) sobre rótulo, categoria e subtítulo de cada ferramenta, com pontuação: nome exato > nome começa com > nome contém > categoria contém > subtítulo contém, limitado a 8 resultados. Acento-insensível ("codigo" acha "código") e case-insensitive. Navegação por teclado (setas + Enter), fecha com Esc ou clique fora. Selecionar um resultado muda `window.location.hash` — mesmo mecanismo de navegação já usado pelos links de categoria/ferramenta (ADR-025), sem depender de nenhum estado do `App.tsx`.

## Motivo

### Substring simples, não fuzzy search

74 ferramentas é um catálogo pequeno o bastante pra busca por substring (rápida, previsível, fácil de testar) resolver bem — um algoritmo de distância de edição ou biblioteca de busca fuzzy seria complexidade desproporcional ao problema real (mesmo princípio anti-overengineering do §62, já citado nas 4 ADRs anteriores desta série).

### Duas instâncias do mesmo componente, não um componente "responsivo" único

O cabeçalho (linha única, categorias + status) e o menu lateral (painel vertical) têm estruturas de layout muito diferentes pra forçar o mesmo componente a se adaptar visualmente às duas com CSS — mais simples renderizar `<SearchBar>` duas vezes (uma por contexto), cada uma escondida via CSS na media query que não é a sua (mesma breakpoint de 720px que já divide `.category-nav`/`.mobile-menu-button`, ADR-025). O índice de busca (`buildSearchIndex`) é construído uma vez, no módulo, e compartilhado pelas duas instâncias.

### Navegação via `window.location.hash`, não prop/callback pro `App.tsx`

Consistente com o próprio mecanismo de navegação existente (ADR-025): os links de categoria/ferramenta já são `<a href="#categoria/ferramenta">` comuns, e o `App.tsx` já escuta `hashchange` globalmente. `SearchBar` não precisa saber nada sobre o estado do `App` — só muda o hash, do mesmo jeito que um link mudaria.

## Verificação

9 testes de lógica pura (`toolSearch.spec.ts`, fixtures isoladas — não o catálogo real, pra não ficar frágil a mudança de rótulo) + 9 de componente (`SearchBar.spec.tsx`, esses sim contra o catálogo real via `tools.ts`, verificando que buscar "juros simples" navega pro hash certo). Suíte completa do frontend: 116 arquivos/439 testes, `tsc`/lint/build de produção limpos. Bundle principal cresce ~1KB gzip (a feature é só indexação de dados que já existiam em `tools.ts`, sem dependência nova).

**Achado real do lint, não do teste**: o primeiro rascunho resetava o índice destacado (`highlightedIndex`) num `useEffect` disparado por mudança de `query` — o lint (`react-hooks`) around corretamente que isso é desnecessário: dá pra resetar direto no mesmo evento que muda a busca (`onChange`), sem outro `setState` encadeado via efeito. Corrigido antes de virar hábito nas próximas ferramentas.

**Mesma limitação das ADRs anteriores desta série**: sem acesso à extensão do Chrome nesta sessão — verificação via testes de componente com render real e navegação de hash de verdade (`window.location.hash`), não inspeção visual do layout responsivo num navegador de verdade.

## Consequências

- `docs/API.md` não ganha entrada nova — busca inteira no navegador, sem backend.
- `SKILL.md` §106.1: busca global considerada implementada. Restam: favoritos/histórico local, PWA.
