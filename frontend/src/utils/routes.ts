const TOOLS_PATH_PREFIX = '/ferramentas';

export const HOME_PATH = '/';

/** Caminho real de uma ferramenta (ADR-065) — substitui o hash antigo
 * (`#categoria/ferramenta`, ADR-025) em todo link interno do site. Mesma
 * hierarquia categoria/ferramenta de sempre, só como caminho de verdade em
 * vez de fragmento, pra cada ferramenta virar uma URL indexável de
 * verdade (crawler/preview de link não executa JS pra "ver" um fragmento). */
export function toolPath(categoryId: string, toolId: string): string {
  return `${TOOLS_PATH_PREFIX}/${categoryId}/${toolId}`;
}

/** Parse reverso de `toolPath()` — usado por `App.tsx` pra decidir qual
 * ferramenta mostrar a partir de `location.pathname`. `null` quando o
 * caminho não tem o formato esperado (não é necessariamente 404: a home
 * — `/` — também não bate aqui, tratada à parte). */
export function parseToolPath(pathname: string): { categoryId: string; toolId: string } | null {
  const match = pathname.match(/^\/ferramentas\/([^/]+)\/([^/]+)\/?$/);
  if (!match) return null;
  return { categoryId: match[1], toolId: match[2] };
}

/** Navega sem recarregar a página (`history.pushState` + `popstate`
 * sintético, já que `pushState` sozinho não dispara evento nenhum) — sem
 * nenhuma biblioteca de router (ADR-025 continua valendo: só trocou de
 * hash pra path de verdade, ver ADR-065). Todo `<a>` de navegação interna
 * do site passa por aqui via `ToolLink`, nunca deixa o navegador seguir o
 * `href` de verdade (evitaria um full-page reload). */
export function navigate(path: string): void {
  if (window.location.pathname === path && window.location.hash === '') return;
  window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
