# ADR-075 — Texto explicativo por ferramenta (SEO de conteúdo), piloto na categoria PDF

**Status:** aceito

## Contexto

O usuário trouxe uma sugestão do ChatGPT: "site de uma página só com várias ferramentas é mal visto pelos buscadores, o certo é uma página por ferramenta". Conferido contra o site real antes de concordar: isso já existe desde o ADR-065/066 (URL própria por ferramenta, título/descrição/canonical/JSON-LD, sitemap com 92 URLs, tudo respondendo 200 em produção).

O ponto fraco real era outro: o `<body>` de cada página pré-renderizada era só `<div id="root"></div>`, e a descrição é uma frase curta ("Reduza o tamanho do arquivo PDF."). O Google executa JS e vê o formulário, mas encontra pouquíssimo texto para entender a página e ranqueá-la ("thin content"). Proposta aceita pelo usuário: texto próprio por ferramenta (introdução, como usar, perguntas frequentes), começando por uma categoria piloto (PDF, 11 ferramentas).

## Decisão

- **`frontend/src/seoContent.ts`** — dados por ferramenta (`categoria/ferramenta` → `{ intro, steps, faq, related }`), separado do `tools.ts` pra não inchar o catálogo. Todo fato do texto foi conferido no backend/formulário antes de escrever (limites de 20 MB/10 MB, até 10 PDFs no juntar, até 50 grupos no separar, os 3 níveis de compressão, ângulos de giro, posição da numeração, retenção de arquivos igual à política de privacidade). Duas FAQs repetidas (privacidade, PDF com senha) são constantes compartilhadas.
- **`components/ToolAbout.tsx`** — card "Sobre: …" abaixo do formulário, **visível pro usuário** (texto escondido só pra buscador é tratado como manipulação). Componente puro, sem hooks, pra funcionar também com `renderToStaticMarkup`. Fica fora de `.tool-spotlight` (senão herdaria o estilo de card e o `h3` escondido de `.tool-spotlight > section`). Fundo opaco + blur iguais ao card do formulário, porque a chuva Matrix (ADR-072) atrapalhava a leitura do texto corrido.
- **Só em PT**: `App.tsx` só renderiza com `language === 'pt'`, mesmo idioma das URLs/canonical/metadados (ADR-066). Em EN o card some.
- **Prerender** (`scripts/prerender-seo.mjs`): carrega `seoContent.ts` e `ToolAbout.tsx` via `ssrLoadModule` (mesmo mecanismo já usado pro `tools.ts`) e coloca o HTML do componente dentro do `<div id="root">`. `createRoot` substitui esse conteúdo quando o JS monta, renderizando o mesmo componente — fonte única de markup, sem duplicar HTML no script. Acrescenta JSON-LD `FAQPage` (mesmas perguntas visíveis na página). JSON-LD agora escapa `<` (`<`), pra texto livre nunca fechar o `<script>` antes da hora.
- **"Ferramentas relacionadas"** viram `ToolLink` (links internos reais, `href` com o caminho da ferramenta) — ajudam o crawler a descobrir e relacionar páginas.

## Motivo

Conteúdo único e útil por página é o que mais pesa no ranqueamento depois da estrutura técnica, que já estava feita. Reaproveitar o prerender existente (em vez de SSR/SSG) mantém a decisão do ADR-066: nginx servindo só arquivos estáticos. Começar por uma categoria deixa o usuário validar tom e formato antes de escrever as ~80 restantes.

## Verificação

- `tsc -b`, `oxlint`: limpos. Testes novos: `ToolAbout.spec.tsx` (render, ferramenta sem conteúdo, `renderToStaticMarkup`) e `seoContent.spec.ts` (toda ferramenta de PDF tem conteúdo; todo id e todo `related` aponta pra ferramenta real, sem se auto-referenciar). Esse segundo teste pegou um link quebrado de verdade durante a implementação (`imagens/girar-espelhar` em vez de `imagens/girar-espelhar-imagem`).
- Suíte completa: 732/733. A falha foi um timeout de 5 s em teste já existente do `App.spec` ("shows a login link…") rodando sob a carga da suíte inteira; passou em todas as reexecuções (`App.spec` isolado e junto com os specs novos).
- `npm run build`: "91 ferramentas (11 com texto explicativo)". HTML gerado conferido: texto dentro de `#root`, `FAQPage` presente, ferramentas de outras categorias sem mudança.
- Servido pelo `nginx.conf` real (container `nginx:1.27-alpine`, mesmo método do ADR-066) e verificado com Playwright: card visível depois que o React monta (desktop 1280px e mobile 390px, sem rolagem horizontal), link relacionado navega sem recarregar, card some em EN, texto completo legível com JavaScript desligado. Usuário revisou o visual/texto no navegador e aprovou.

## Consequências

- As 11 ferramentas de PDF têm conteúdo indexável real no HTML entregue. As outras categorias continuam como antes até ganharem entrada em `seoContent.ts` — sem lista separada pra manter, o prerender só injeta o que existir.
- Texto novo precisa continuar batendo com o comportamento real: mudar limite/opção de uma ferramenta exige revisar a entrada dela em `seoContent.ts`.
- Breve "flash" do texto estático antes do JS montar no primeiro carregamento sem cache (o mesmo conteúdo, sem cabeçalho) — aceito, é o comportamento normal de prerender sem hidratação.
- Meta descriptions continuam as frases curtas do `tools.ts`; melhorá-las (120–155 caracteres, termos de busca) fica como item separado.
