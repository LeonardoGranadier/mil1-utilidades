// Passo de build (ADR-066) que roda depois de `vite build` — gera um
// `index.html` próprio por ferramenta (título/descrição/Open Graph/
// canonical/JSON-LD corretos), mais `sitemap.xml`/`robots.txt`. Não é SSR
// de verdade: o `<body>` continua igual (`<div id="root">` + o script da
// SPA), só o `<head>` muda por URL — suficiente pra crawlers que não
// executam JS (preview de link no WhatsApp/Twitter, a maioria dos
// buscadores) verem o título/descrição certos sem precisar de um servidor
// Node rodando React em produção (o nginx continua servindo só arquivos
// estáticos, ADR-025/065).
//
// Desde o ADR-075 o `<body>` também ganha conteúdo: o texto explicativo
// da ferramenta (`ToolAbout`, dados em `seoContent.ts`) é renderizado com
// `renderToStaticMarkup` dentro do `<div id="root">` — mesmo componente que
// o React monta por cima quando o JS carrega (`createRoot` substitui o
// conteúdo do container), então o texto que o crawler lê é o mesmo que o
// usuário vê, não uma versão escondida só pra buscador.
//
// Usa `vite.ssrLoadModule` só pra ler os metadados de `tools.ts` (id/
// label/subtitle por ferramenta) dentro de um script Node puro, sem
// precisar duplicar esse catálogo em outro arquivo — `lazy()` nos
// componentes mais pesados (ADR-031/041/052) garante que nenhum deles é
// de fato executado aqui, só a lista de categorias/ferramentas é lida.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const SITE_URL = 'https://www.mil1utilidades.com.br';
const HOME_DESCRIPTION = 'Ferramentas rápidas de arquivo — encurtar links, PDF, imagens, áudio e vídeo — sem cadastro.';

async function loadModules() {
  const server = await createServer({
    root: ROOT,
    configFile: false,
    envDir: path.resolve(ROOT, '..'),
    plugins: [react()],
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
  });
  try {
    const tools = await server.ssrLoadModule('/src/tools.ts');
    const seo = await server.ssrLoadModule('/src/seoContent.ts');
    const about = await server.ssrLoadModule('/src/components/ToolAbout.tsx');
    return { categories: tools.CATEGORIES, getToolSeoContent: seo.getToolSeoContent, ToolAbout: about.ToolAbout };
  } finally {
    await server.close();
  }
}

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// `<` escapado pra um texto com "</script>" nunca fechar o bloco antes da
// hora — o conteúdo é nosso, mas o FAQ é texto livre.
function jsonLdScript(entry) {
  return `    <script type="application/ld+json">${JSON.stringify(entry).replace(/</g, '\\u003c')}</script>`;
}

function buildHead(template, { title, description, canonical, jsonLdList, bodyHtml = '', preloads = [] }) {
  let html = template;
  const replacements = [
    [/<title>.*?<\/title>/, `<title>${escapeHtml(title)}</title>`],
    [/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${escapeHtml(description)}" />`],
    [/<meta property="og:title" content=".*?" \/>/, `<meta property="og:title" content="${escapeHtml(title)}" />`],
    [/<meta property="og:description" content=".*?" \/>/, `<meta property="og:description" content="${escapeHtml(description)}" />`],
    [/<meta property="og:url" content=".*?" \/>/, `<meta property="og:url" content="${canonical}" />`],
    [/<meta name="twitter:title" content=".*?" \/>/, `<meta name="twitter:title" content="${escapeHtml(title)}" />`],
    [/<meta name="twitter:description" content=".*?" \/>/, `<meta name="twitter:description" content="${escapeHtml(description)}" />`],
  ];
  for (const [pattern, value] of replacements) {
    html = html.replace(pattern, value);
  }
  const jsonLdScripts = jsonLdList.map(jsonLdScript).join('\n');
  const extra = `    <link rel="canonical" href="${canonical}" />\n${jsonLdScripts}\n${preloads.map((tag) => `    ${tag}\n`).join('')}`;
  html = html.replace('</head>', `${extra}  </head>`);
  return bodyHtml ? html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`) : html;
}

function faqJsonLd(faq) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

function toolJsonLd(category, tool, canonical, seoContent) {
  const entries = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: tool.label,
      description: tool.subtitle,
      url: canonical,
      applicationCategory: 'UtilityApplication',
      operatingSystem: 'Qualquer um (roda no navegador)',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      // A categoria ainda não tem URL própria (só a ferramenta e a home) —
      // aponta pro canonical da própria ferramenta, mesmo padrão usado por
      // sites que têm categoria só como filtro, não como página separada.
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Mil1 Utilidades', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: category.label, item: canonical },
        { '@type': 'ListItem', position: 3, name: tool.label, item: canonical },
      ],
    },
  ];
  if (seoContent) entries.push(faqJsonLd(seoContent.faq));
  return entries;
}

// Arquivos de cada ferramenta (ADR-135). Sem isto o navegador só descobriria a
// ferramenta depois de baixar e executar o arquivo principal.
async function toolFiles(categories) {
  const source = await readFile(path.join(ROOT, 'src/tools.ts'), 'utf8');
  const modules = new Map([...source.matchAll(/^const (\w+) = lazyTool\(\(\) => import\('\.\/([^']+)'\)/gm)].map(([, name, file]) => [name, file]));
  const entries = [...source.matchAll(/\bid: '([^']+)',\s+label: (?:(?!\bid: ')[\s\S])*?\bComponent: (\w+),/g)].map(([, id, name]) => [id, modules.get(name)]);
  const tools = categories.flatMap((category) => category.tools);
  if (entries.length !== tools.length || tools.some((tool, i) => tool.id !== entries[i][0] || !entries[i][1])) {
    throw new Error('src/tools.ts mudou de formato: não dá para saber o arquivo de cada ferramenta');
  }
  return new Map(tools.map((tool, i) => [tool, `src/${entries[i][1]}`]));
}

function preloadTags(manifest, sources) {
  const seen = new Set();
  const css = new Set();
  const visit = (key) => {
    const chunk = manifest[key];
    // Sem entrada própria: faz parte do arquivo principal, que a página já pede
    // (ex.: o "baixar vídeo por link", que também aparece na home).
    if (!chunk || chunk.isEntry || seen.has(chunk.file)) return;
    seen.add(chunk.file);
    for (const file of chunk.css ?? []) css.add(file);
    for (const imported of chunk.imports ?? []) visit(imported);
  };
  for (const source of sources) visit(manifest[`${source}.tsx`] ? `${source}.tsx` : `${source}.ts`);
  return [
    ...[...seen].map((file) => `<link rel="modulepreload" crossorigin href="/${file}" />`),
    ...[...css].map((file) => `<link rel="preload" as="style" crossorigin href="/${file}" />`),
  ];
}

// O Workbox baixa os arquivos do modo offline um de cada vez. Este trecho, que
// roda antes dele, adianta vários em paralelo: como têm cache longo (ADR-135),
// o Workbox já os encontra no navegador. Se falhar, ele baixa normalmente.
async function writeServiceWorkerWarmup() {
  const worker = await readFile(path.join(DIST_DIR, 'sw.js'), 'utf8');
  const files = [...worker.matchAll(/url:\s*"(assets\/[^"]+)",\s*revision:\s*null|revision:\s*null,\s*url:\s*"(assets\/[^"]+)"/g)].map(([, a, b]) => `/${a ?? b}`);
  if (files.length === 0 || !worker.includes('sw-warm.js')) throw new Error('sw.js mudou de formato: lista de arquivos vazia');
  const script = `// Gerado por scripts/prerender-seo.mjs (ADR-136).
const files = ${JSON.stringify(files)};
self.addEventListener('install', () => {
  const next = async () => {
    for (let file; (file = files.shift()); ) {
      await fetch(file, { priority: 'low' }).then((response) => response.arrayBuffer()).catch(() => {});
    }
  };
  for (let i = 0; i < 6; i += 1) void next();
});
`;
  await writeFile(path.join(DIST_DIR, 'sw-warm.js'), script, 'utf8');
  return files.length;
}

async function main() {
  const { categories, getToolSeoContent, ToolAbout } = await loadModules();
  const manifestDir = path.join(DIST_DIR, '.vite');
  const manifest = JSON.parse(await readFile(path.join(manifestDir, 'manifest.json'), 'utf8'));
  await rm(manifestDir, { recursive: true });
  const files = await toolFiles(categories);
  const template = await readFile(path.join(DIST_DIR, 'index.html'), 'utf8');

  const homeHtml = buildHead(template, {
    title: 'Mil1 Utilidades',
    description: HOME_DESCRIPTION,
    canonical: `${SITE_URL}/`,
    jsonLdList: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Mil1 Utilidades', url: `${SITE_URL}/` }],
  });
  await writeFile(path.join(DIST_DIR, 'index.html'), homeHtml, 'utf8');

  const urls = [`${SITE_URL}/`];
  let withContent = 0;

  for (const category of categories) {
    for (const tool of category.tools) {
      const canonical = `${SITE_URL}/ferramentas/${category.id}/${tool.id}`;
      urls.push(canonical);
      const seoContent = getToolSeoContent(category.id, tool.id);
      const html = buildHead(template, {
        title: `${tool.label} — Mil1 Utilidades`,
        description: tool.subtitle,
        canonical,
        jsonLdList: toolJsonLd(category, tool, canonical, seoContent),
        bodyHtml: seoContent ? renderToStaticMarkup(createElement(ToolAbout, { content: seoContent, label: tool.label })) : '',
        preloads: preloadTags(manifest, [files.get(tool), ...(seoContent ? [`src/seo/${category.id}`] : [])]),
      });
      if (seoContent) withContent += 1;
      // Arquivo plano (`ferramentas/categoria/ferramenta.html`), não
      // `.../ferramenta/index.html` — bate com `$uri.html` no nginx.conf
      // sem precisar de barra no final (sem isso, o nginx devolveria um
      // 301 pra virar diretório antes de servir o `index.html` de dentro).
      const outDir = path.join(DIST_DIR, 'ferramentas', category.id);
      await mkdir(outDir, { recursive: true });
      await writeFile(path.join(outDir, `${tool.id}.html`), html, 'utf8');
    }
  }

  const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls.map((url) => `  <url><loc>${url}</loc></url>`), '</urlset>', ''].join(
    '\n',
  );
  await writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemap, 'utf8');

  const robots = ['User-agent: *', 'Allow: /', '', `Sitemap: ${SITE_URL}/sitemap.xml`, ''].join('\n');
  await writeFile(path.join(DIST_DIR, 'robots.txt'), robots, 'utf8');

  const warmed = await writeServiceWorkerWarmup();
  console.log(`Modo offline: ${warmed} arquivos adiantados em paralelo.`);
  console.log(
    `SEO prerender: ${urls.length - 1} ferramentas (${withContent} com texto explicativo) + home, sitemap.xml (${urls.length} URLs) e robots.txt gerados.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
