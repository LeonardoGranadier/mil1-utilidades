# ADR-063 — Home vira um diretório com o catálogo inteiro (substitui "Ferramentas populares")

**Status:** aceito

## Contexto

Usuário enviou um print da home do 123apps.com (site de referência do setor) e pediu pra "mudar completamente" a nossa home, "centralizar as ferramentas igual a imagem", mantendo o menu de categorias no topo e preparando PT/EN. Pedido grande e ambíguo o bastante pra arriscar desfazer sem querer todo o trabalho visual acumulado nesta sessão (tema escuro "cósmico" + destaque de cor por categoria, ADR-053 a ADR-062) — usado `AskUserQuestion` pra travar o escopo antes de implementar:

1. **Manter o tema escuro** ("vidro escuro", brilho por categoria) — não copiar o tema claro do 123apps, só reorganizar layout/conteúdo da home.
2. **O novo diretório substitui a home atual por completo** (não é uma página nova) — hash vazio passa a mostrar o catálogo inteiro agrupado por categoria, em vez da dupla antiga "Ferramentas populares" (curadoria de 9, ADR-044) + ferramenta padrão aberta por baixo.
3. **PT/EN fica só como preparação de estrutura nesta rodada** — infraestrutura de i18n e o texto fixo do site (menu, botões, rodapé); tradução do conteúdo das ~90 ferramentas fica pra uma rodada separada depois.

Esta ADR cobre apenas o item 2 (o item 3 é trabalho futuro, ainda não iniciado).

## Decisão

Novo componente `AllToolsDirectory` (`frontend/src/components/AllToolsDirectory.tsx`/`.css`/`.spec.tsx`) renderizado em `App.tsx` quando `isHomeView` é verdadeiro, **no lugar** do bloco antigo `{isHomeView && <PopularToolsSection />}` seguido da ferramenta padrão aberta por baixo:

```tsx
{isHomeView ? (
  <AllToolsDirectory onNavigate={() => setMobileMenuOpen(false)} />
) : active.notFound ? (
  <NotFoundView />
) : (
  <section className="tool-spotlight" key={activeTool.id}>...
)}
```

`AllToolsDirectory` itera `CATEGORIES` (fonte única de verdade em `tools.ts`, sem dado novo) e, pra cada categoria, renderiza um `<h2>` com a cor da categoria (`utils/categoryAccents.ts`, nenhuma cor nova definida) seguido de um grid com **todas** as ferramentas daquela categoria — reaproveitando o padrão visual "vidro escuro com brilho neon" já estabelecido (ADR-053/055): fundo semi-transparente + blur, borda e brilho na cor da categoria, mesmo em cima do fundo cósmico da home.

**Achado durante a implementação, corrigido antes de chegar no usuário:** a primeira tentativa fez `git mv` de `PopularToolsSection.*` direto pra `AllToolsDirectory.*`, assumindo que o componente antigo estava sendo totalmente aposentado. Um grep de verificação (`grep -rn "PopularToolsSection"`) revelou que `NotFoundView.tsx` importa `PopularToolsSection` independentemente, pra mostrar uma lista pequena de sugestões na página 404 — um uso real que teria quebrado (import de módulo inexistente) e que conceitualmente nunca deveria virar o catálogo inteiro (um 404 do tamanho da home inteira derrota o propósito de ser um fallback leve). Corrigido restaurando os três arquivos originais via `git show HEAD:<path>`, mantendo `PopularToolsSection` intocado e exclusivo da 404, e `AllToolsDirectory` como componente novo e independente.

## Motivo

O pedido original citava um site de referência que mostra o catálogo inteiro de cara, sem abrir nenhuma ferramenta específica por padrão — temos quase 90 ferramentas, mais do que cabe numa curadoria de 9. O usuário confirmou explicitamente que isso deveria **substituir** a home, não coexistir com ela, e que o tema escuro já construído nesta sessão não deveria ser trocado — só o conteúdo/layout da home muda, a linguagem visual continua.

## Verificação

- `tsc --noEmit` e `oxlint`: limpos.
- Suíte completa do frontend: **641/641 testes passando** em 164 arquivos (rodada completa, não só os arquivos tocados) — incluindo um teste em `App.spec.tsx` que dependia do comportamento antigo (a home abrir automaticamente a ferramenta padrão com o botão de favoritar visível); corrigido navegando explicitamente pra `#links/encurtar` antes de testar o toggle de favorito, já que agora o botão de favoritar só existe dentro do spotlight de uma ferramenta de verdade, não mais na home.
- Verificado num navegador real (Playwright, já que a extensão Claude in Chrome não estava conectada nesta sessão):
  - Home: hero + 9 categorias + 90 cards de ferramenta renderizados, cada categoria com sua cor (`#pdf` laranja, `#imagens` rosa, etc.).
  - Clique num card da home navega corretamente (`#pdf/comprimir` → spotlight "Comprimir PDF" aberto).
  - Largura mobile (390px): grid vira 1 coluna, hero e cards continuam legíveis.
  - 404 (`#categoria-inexistente/fake`): continua mostrando a `PopularToolsSection` restaurada (9 links de sugestão), não o catálogo inteiro — confirma que a correção do achado acima não regrediu.

## Consequências

- Home deixa de abrir qualquer ferramenta específica por padrão — é puramente um diretório de navegação agora. A ferramenta "Encurtar link" (primeira categoria/primeira ferramenta) continua sendo a ativa internamente pra fins de histórico (`recordVisit` na carga inicial, ADR-039) mesmo sem ser exibida, mas isso é um detalhe de estado interno sem efeito visual.
- `PopularToolsSection` sobrevive exclusivamente como a lista de sugestões da página 404 — seu escopo e propósito ficam mais claros agora que não tem mais relação nenhuma com a home.
- PT/EN (item 3 do pedido original) fica como próxima rodada separada: infraestrutura de i18n (provavelmente um dicionário simples por idioma, já que não há biblioteca de i18n instalada), toggle 🌐 PT/EN na UI, e preferência persistida em `localStorage` (mesmo padrão já usado por favoritos/histórico) — tradução do conteúdo das ferramentas fica de fora por enquanto, por decisão explícita do usuário.
