import { loadSeoContent } from '../seo/load';
import { CATEGORIES } from '../tools';
import { parseToolPath } from './routes';

/** Quanto o texto pronto pode segurar o site antes de o menu aparecer. */
const MAX_WAIT_MS = 1500;

/** Espera a ferramenta do endereço, para trocar o texto pronto da página
 * (ADR-075) pela tela completa de uma vez, sem nada pular (ADR-135). Nunca
 * falha: se não der para baixar, quem avisa é a própria tela. */
export async function preloadCurrentTool(pathname: string): Promise<void> {
  const route = parseToolPath(pathname);
  const tool = CATEGORIES.find(({ id }) => id === route?.categoryId)?.tools.find(({ id }) => id === route?.toolId);
  if (!route || !tool) return;
  await Promise.race([
    Promise.allSettled([tool.Component.preload(), loadSeoContent(route.categoryId, route.toolId)]),
    new Promise((resolve) => setTimeout(resolve, MAX_WAIT_MS)),
  ]);
}
