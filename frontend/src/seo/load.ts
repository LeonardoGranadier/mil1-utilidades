import type { ToolSeoContent } from './shared';

type CategoryContent = Record<string, ToolSeoContent>;

const LOADERS: Record<string, () => Promise<{ CONTENT: CategoryContent }>> = {
  'audio-video': () => import('./audio-video'),
  'dev-tools': () => import('./dev-tools'),
  geografia: () => import('./geografia'),
  imagens: () => import('./imagens'),
  investidor: () => import('./investidor'),
  links: () => import('./links'),
  'matematica-financas': () => import('./matematica-financas'),
  pdf: () => import('./pdf'),
  produtividade: () => import('./produtividade'),
  utilitarios: () => import('./utilitarios'),
};

const loaded = new Map<string, CategoryContent>();

/** Texto já baixado, para mostrar sem esperar. */
export function loadedSeoContent(categoryId: string, toolId: string): ToolSeoContent | undefined {
  return loaded.get(categoryId)?.[`${categoryId}/${toolId}`];
}

/** Baixa os textos da categoria, uma vez só. */
export async function loadSeoContent(categoryId: string, toolId: string): Promise<ToolSeoContent | undefined> {
  if (!loaded.has(categoryId) && Object.hasOwn(LOADERS, categoryId)) {
    loaded.set(categoryId, (await LOADERS[categoryId]()).CONTENT);
  }
  return loadedSeoContent(categoryId, toolId);
}
