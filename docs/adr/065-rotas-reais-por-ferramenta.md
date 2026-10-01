# ADR-065 — URL de caminho real por ferramenta, substitui o hash (reabre ADR-025)

**Status:** aceito

## Contexto

Backlog `SKILL.md` §106.2 registrava "páginas individuais indexáveis por ferramenta" como um item que exigia reabrir a decisão do ADR-025 (navegação 100% por hash, `#categoria/ferramenta`, sem router) antes de qualquer código. Usuário confirmou explicitamente que quer SEO de verdade ("quero aparecer bem no Google"), não só uma URL mais bonita — o que exige URLs de caminho real: crawlers de preview de link (WhatsApp/Twitter/Facebook) não executam JavaScript, então nunca "veem" o conteúdo depois de um `#fragmento`, e buscadores tratam fragmento como a mesma página, nunca páginas distintas indexáveis.

Decisão de formato de URL confirmada via `AskUserQuestion`: `/ferramentas/categoria/ferramenta` (ex.: `/ferramentas/pdf/comprimir`) — prefixo "ferramentas" reserva o resto do site pra páginas futuras sem colidir com nenhum id de categoria, mantendo a mesma hierarquia categoria/ferramenta de sempre.

Esta ADR cobre só a migração de rota em si (item 1 do plano em duas etapas). A segunda etapa — gerar HTML estático por ferramenta com título/descrição/Open Graph/canonical/JSON-LD corretos, mais `sitemap.xml`/`robots.txt` — é uma ADR separada (ADR-066), porque é a parte que de fato entrega o SEO; esta aqui só troca o mecanismo de navegação sem o qual a segunda etapa não faz sentido.

## Decisão

Nenhuma biblioteca de router instalada — mesmo espírito do ADR-025 original (navegação simples o bastante pra não precisar de uma), só trocando `location.hash` por `history.pushState`/`location.pathname`:

- `utils/routes.ts` — `toolPath(categoryId, toolId)` (gera `/ferramentas/categoria/ferramenta`), `parseToolPath(pathname)` (parse reverso), `HOME_PATH` (`/`), e `navigate(path)` (`history.pushState` + dispara um `PopStateEvent` sintético, já que `pushState` sozinho não notifica nada).
- `components/ToolLink.tsx` — `<a>` de navegação interna: `href` é sempre o caminho real (bom pra SEO, abrir em nova aba, Ctrl+clique, hover mostrando a URL), mas o clique normal nunca deixa o navegador seguir esse `href` de verdade — intercepta com `preventDefault` + `navigate()`, evitando um full-page reload. Substitui **todo** `<a href={\`#...\`}>` de navegação interna do site (nav de categorias, dropdown, menu mobile, busca, favoritos, histórico, diretório da home, ferramentas populares, visão geral do Investidor).
- `App.tsx`: `parseHash`/`isEmptyHash` viram `parseActive`/`isHomePath` (leem `location.pathname` em vez de `location.hash`); o listener `hashchange` vira `popstate`.
- **Compatibilidade com links/favoritos antigos**: `redirectLegacyHash()` roda uma vez, antes do primeiro parse — se a URL ainda é só `/` mas carrega um hash no formato antigo (`#categoria/ferramenta`) reconhecido, reescreve pra `/ferramentas/categoria/ferramenta` via `history.replaceState` (não `pushState`: é correção silenciosa de endereço, não deveria virar uma entrada extra no histórico). Sem isso, qualquer link ou favorito salvo antes desta ADR cairia em 404.
- O hash especial de pós-login (`#__mil1_just_logged_in`, ADR-040) continua existindo como hash — é um sinal transitório do backend, independente de path, convive sem conflito (fragmento e caminho são partes separadas da URL). Só muda o destino final depois da migração: `navigate(HOME_PATH)` em vez de setar o hash pra primeira ferramenta.

## Motivo

`nginx.conf` já tinha `try_files $uri $uri/ /index.html` (fallback de SPA) configurado antes mesmo desta ADR — a infraestrutura de produção já aceitava URL de caminho real sem nenhuma mudança. Dado isso, o único trabalho real era no cliente: trocar o mecanismo de parse/navegação e atualizar todo link interno, o que dá pra fazer com ~30 linhas de utilitário (`routes.ts`) e um componente pequeno (`ToolLink`) em vez de adotar uma biblioteca de router inteira — consistente com a postura original do ADR-025 de que o site não precisa de um router de verdade, só de uma forma de ler/escrever a URL.

## Verificação

- `tsc --noEmit` e `oxlint`: limpos.
- Suíte completa do frontend: **665/665 testes passando** em 169 arquivos (antes: 652/167 — 13 novos: `utils/routes.spec.ts`, `components/ToolLink.spec.tsx`, mais 2 testes novos em `App.spec.tsx` cobrindo deep link direto e redirecionamento de hash antigo). Toda spec que verificava um `href="#categoria/ferramenta"` foi atualizada pro formato novo (`InvestorOverview`, `PopularToolsSection`, `NotFoundView`, `AllToolsDirectory`, `SearchBar`, `App`).
- Verificado num navegador real (Playwright): abrir `/ferramentas/pdf/comprimir` direto já carrega a ferramenta certa (deep link); abrir `/#links/encurtar` (formato antigo) redireciona pra `/ferramentas/links/encurtar` automaticamente; clicar num card da home navega sem recarregar a página, e o botão **voltar/avançar do navegador** funciona corretamente (volta pra home, avança de volta pra ferramenta) — algo que só funciona de verdade com `popstate` tratado, não é automático; `/ferramentas/foo/bar` (caminho desconhecido) mostra a 404 normalmente.

## Consequências

- Toda ferramenta agora tem uma URL própria, estável e compartilhável (`/ferramentas/categoria/ferramenta`) — pré-requisito pra ADR-066 (sitemap + meta tags/Open Graph por ferramenta), que é quem de fato entrega o SEO.
- Um link ou favorito salvo no formato hash antigo (de antes desta ADR) continua funcionando — redirecionado automaticamente, sem quebrar nada que já estava em uso.
- Qualquer novo link de navegação interna deve usar `ToolLink`/`navigate()`/`toolPath()` em vez de um `<a href="#...">` cru — um `href` apontando pra um hash velho não seria mais entendido por `parseActive()`.
- A rota raiz (`/`) continua sendo exclusivamente a home/diretório (ADR-063); não existe (ainda) nenhuma outra página fixa (ex.: `/sobre`) que precisasse ser diferenciada de uma categoria — o prefixo `/ferramentas` já reserva esse espaço pra quando isso existir.
