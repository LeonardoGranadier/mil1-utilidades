// Todos os textos juntos: só para o build (`scripts/prerender-seo.mjs`) e os
// testes. O site usa `seo/load.ts`, que baixa uma categoria por vez (ADR-135).
import { CONTENT as audioVideo } from './seo/audio-video';
import { CONTENT as devTools } from './seo/dev-tools';
import { CONTENT as geografia } from './seo/geografia';
import { CONTENT as imagens } from './seo/imagens';
import { CONTENT as investidor } from './seo/investidor';
import { CONTENT as links } from './seo/links';
import { CONTENT as matematicaFinancas } from './seo/matematica-financas';
import { CONTENT as pdf } from './seo/pdf';
import { CONTENT as produtividade } from './seo/produtividade';
import { CONTENT as utilitarios } from './seo/utilitarios';
import type { ToolSeoContent } from './seo/shared';

export const TOOL_SEO_CONTENT: Record<string, ToolSeoContent> = {
  ...audioVideo,
  ...devTools,
  ...geografia,
  ...imagens,
  ...investidor,
  ...links,
  ...matematicaFinancas,
  ...pdf,
  ...produtividade,
  ...utilitarios,
};

export function getToolSeoContent(categoryId: string, toolId: string): ToolSeoContent | undefined {
  return TOOL_SEO_CONTENT[`${categoryId}/${toolId}`];
}
