# ADR-066 — Prerender de SEO por ferramenta: título/descrição/Open Graph/JSON-LD + sitemap + robots.txt

**Status:** aceito

## Contexto

Segunda e última etapa do plano combinado com o usuário em ADR-065: URL de caminho real por ferramenta já existe (ADR-065), mas sozinha não entrega "SEO de verdade" — o que o usuário pediu explicitamente ("quero aparecer bem no Google"). Crawlers de preview de link (WhatsApp/Twitter/Facebook) não executam JavaScript, então nunca "veem" o título/descrição reais de uma ferramenta se eles só existem depois que o React monta. Faltava: título/descrição únicos por página, Open Graph/Twitter Card corretos, `<link rel="canonical">`, dados estruturados (Schema.org) e os arquivos clássicos que todo site indexável tem (`sitemap.xml`, `robots.txt`).

## Decisão

Sem SSR de verdade (nenhum servidor Node rodando React em produção) e sem framework de SSG novo (Next.js/Remix/vike) — um passo de build que gera, pra cada uma das ~90 ferramentas, um `index.html` próprio com o `<head>` certo, mantendo o `<body>` idêntico ao de sempre (`<div id="root">` + o script da SPA). O conteúdo interativo de cada ferramenta continua carregando via JS normalmente — só o que um crawler vê *antes* de executar JS que muda por URL.

- `frontend/scripts/prerender-seo.mjs` — roda depois de `vite build` (`package.json`: `"build": "tsc -b && vite build && node scripts/prerender-seo.mjs"`). Usa `vite.createServer(...).ssrLoadModule('/src/tools.ts')` só pra ler os metadados do catálogo (id/label/subtitle) dentro de um script Node puro — sem duplicar `tools.ts` num segundo arquivo "só de dados". Os componentes mais pesados (ADR-031/041/052) usam `lazy()`, então nada deles é de fato executado aqui, só a lista de categorias/ferramentas é lida (~1,3s).
- Pra cada ferramenta: clona o `dist/index.html` já buildado e troca `<title>`, `<meta name="description">`, `og:title`/`og:description`/`og:url`, `twitter:title`/`twitter:description`, acrescenta `<link rel="canonical">` e dois blocos JSON-LD (`SoftwareApplication` + `BreadcrumbList` Home→Categoria→Ferramenta — a categoria ainda não tem URL própria, então o item da categoria aponta pro canonical da própria ferramenta, mesmo padrão usado quando uma categoria é só um filtro, não uma página separada). Escreve em **`dist/ferramentas/categoria/ferramenta.html`** (arquivo plano, não `.../ferramenta/index.html`).
- A home (`dist/index.html`) recebe o mesmo tratamento (canonical + `WebSite` JSON-LD), sobrescrevendo o arquivo original.
- Gera `dist/sitemap.xml` (91 URLs: home + 90 ferramentas) e `dist/robots.txt` (`Allow: /` + referência ao sitemap).
- **`nginx.conf` ajustado** pra servir isso sem nenhuma volta desnecessária: `try_files $uri $uri.html $uri/ =404;` — `$uri.html` bate direto com o arquivo pré-renderizado (`/ferramentas/pdf/comprimir` → `ferramentas/pdf/comprimir.html`), sem precisar de barra no final. Antes dessa regra, `$uri/` (que bate com qualquer coisa que pareça diretório) teria disparado um 301 pra acrescentar a barra antes de servir `index.html` de dentro — um pulo extra desnecessário pra todo crawler/link compartilhado. A regra final, `=404`, substitui o fallback antigo pro `index.html` genérico: como toda ferramenta real já tem seu próprio arquivo pré-renderizado agora, um caminho que não bate com nenhum é mesmo inválido — **não é mais uma rota dinâmica esperando cair no SPA**. Combinado com `error_page 404 =404 /index.html;`: o corpo da resposta continua sendo o `index.html` da SPA (que sabe mostrar a 404 de verdade — busca + sugestões, `NotFoundView` — assim que o JS carrega), mas o **status HTTP agora é 404 de verdade**, não mais um 200 fingindo ser a home (um "soft 404", problema que o próprio Google Search Console sinaliza).

## Motivo

Gerar HTML estático por rota conhecida (as ~90 ferramentas são um conjunto finito e fixo em tempo de build, não rotas dinâmicas por parâmetro de usuário) é exatamente o caso de uso de uma SSG — mas adotar um framework de SSG inteiro (que normalmente também assume SSR/hidratação de verdade) seria desproporcional ao problema real: o conteúdo interativo de cada ferramenta já funciona perfeitamente client-side, só faltava o `<head>` correto por URL. Um script de ~130 linhas usando a própria API de SSR do Vite (já uma dependência existente) resolve isso sem framework novo, e sem precisar de servidor Node em produção — `nginx` continua servindo só arquivos estáticos, decisão de infraestrutura que não muda.

## Verificação

- `tsc --noEmit`/`oxlint`: limpos (o script novo é `.mjs`, fora do `tsconfig`).
- Suíte completa do frontend sem mudança de comportamento (nenhum arquivo de app tocado nesta ADR, só `nginx.conf`/`package.json`/o script novo).
- `npm run build` completo testado de ponta a ponta: `tsc -b && vite build && node scripts/prerender-seo.mjs` roda sem erro, gera os 90 arquivos + home + sitemap + robots.
- **Verificado contra o `nginx.conf` real**, não só o dev server do Vite — subido um container `nginx:1.27-alpine` apontando pro `dist/` gerado e pro `nginx.conf` do repositório (mesma imagem usada em produção, só sem rebuildar a imagem Docker inteira):
  - `/ferramentas/pdf/comprimir` (sem barra) → **200 direto**, sem redirect (achado real do primeiro teste: antes do ajuste em `nginx.conf`, essa URL batia na regra de diretório e tomava um 301 desnecessário pra virar `/ferramentas/pdf/comprimir/`).
  - `/ferramentas/foo/bar` (ferramenta que não existe) → **404 de verdade** no protocolo HTTP (confirmado via Playwright: `response.status() === 404`), mas o HTML renderizado continua mostrando a `NotFoundView` certa (busca + sugestões) depois que o React monta — **antes desse ajuste** (fallback genérico pro `index.html`), esse mesmo caminho devolvia 200 com o corpo de sempre, um soft 404 clássico.
  - `/` (home) → 200, título/descrição/canonical corretos.
  - `/sitemap.xml` → 91 URLs; `/robots.txt` → aponta pro sitemap.
  - Asset estático (`favicon.png`) e o content-type especial do `manifest.webmanifest` (ADR-046) continuam intactos — a nova regra não quebrou nada que já funcionava.
- Conteúdo de uma página real inspecionado manualmente (`/ferramentas/imagens/remover-fundo`): título, descrição, Open Graph e canonical todos com o texto certo da ferramenta, não o genérico da home.

## Consequências

- Toda ferramenta agora tem título/descrição únicos, Open Graph/Twitter Card corretos, `rel=canonical`, `BreadcrumbList` e `SoftwareApplication` (Schema.org) — o que falta pra um crawler que não executa JS indexar/exibir a ferramenta corretamente.
- `sitemap.xml`/`robots.txt` existem pela primeira vez no site.
- Um caminho inválido agora devolve um 404 HTTP real (não um soft 404) — efeito colateral positivo do ajuste de `nginx.conf`, além de resolver o objetivo original desta ADR.
- Qualquer ferramenta nova adicionada a `tools.ts` ganha automaticamente sua própria página pré-renderizada e entrada no sitemap no próximo build — nenhuma lista separada pra manter manualmente (o script lê `CATEGORIES` direto, mesma fonte única de verdade de sempre).
- O conteúdo das ~90 ferramentas em si (a parte interativa, pós-hidratação) continua só em português (ADR-064) — os metadados gerados aqui (`title`/`description`/JSON-LD) também, por ora; uma versão em inglês desses metadados fica pra quando a tradução do conteúdo das ferramentas acontecer.
- Nota técnica menor, sem efeito observável: o manifesto de precache do `vite-plugin-pwa` (ADR-046) é calculado durante `vite build`, antes deste script rodar — o `index.html` que ele registra no precache tem uma revisão calculada sobre o conteúdo *antes* da injeção de SEO da home. Não quebra nada (o Service Worker ainda busca e armazena o arquivo real, mais atualizado), só não é tecnicamente a mesma revisão computada; não justificou reordenar o pipeline de build por isso.
