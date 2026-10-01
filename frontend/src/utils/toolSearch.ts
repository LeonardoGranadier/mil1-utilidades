import type { Category, Tool } from '../tools';
import { translateCategoryLabel, type Language } from './i18n';
import { translateToolLabel, translateToolSubtitle } from './toolTranslations';

export interface SearchableTool {
  categoryId: string;
  categoryLabel: string;
  tool: Tool;
}

export interface SearchResult extends SearchableTool {
  score: number;
}

const MAX_RESULTS = 8;

/** Achata as categorias em uma lista plana de ferramentas pesquisáveis —
 * construída uma vez (as categorias são estáticas em tempo de execução),
 * não recalculada a cada tecla digitada. */
export function buildSearchIndex(categories: Category[]): SearchableTool[] {
  return categories.flatMap((category) => category.tools.map((tool) => ({ categoryId: category.id, categoryLabel: category.label, tool })));
}

/** Remove acentos e caixa — "codigo" precisa achar "código", sem exigir
 * que o usuário digite o acento certo. */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/** Busca por substring com pontuação simples — nome exato > nome começa
 * com > nome contém > categoria contém > subtítulo contém. Ordena pela
 * pontuação e limita a `MAX_RESULTS`, para não despejar as 74 ferramentas
 * na tela numa busca genérica demais.
 *
 * `language` (ADR-067) — busca contra o texto *exibido* (nome/subtítulo/
 * categoria traduzidos quando `language === 'en'`, não o original em PT) —
 * sem isso, digitar "compress" com o site em EN não acharia "Compress PDF"
 * porque o índice só conhecia o nome em PT ("Comprimir PDF"). */
export function searchTools(index: SearchableTool[], query: string, language: Language = 'pt'): SearchResult[] {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return [];

  const results: SearchResult[] = [];
  for (const item of index) {
    const label = normalize(translateToolLabel(language, item.categoryId, item.tool.id, item.tool.label));
    const category = normalize(translateCategoryLabel(language, item.categoryId, item.categoryLabel));
    const subtitle = normalize(translateToolSubtitle(language, item.categoryId, item.tool.id, item.tool.subtitle));

    let score = 0;
    if (label === normalizedQuery) score = 100;
    else if (label.startsWith(normalizedQuery)) score = 80;
    else if (label.includes(normalizedQuery)) score = 60;
    else if (category.includes(normalizedQuery)) score = 40;
    else if (subtitle.includes(normalizedQuery)) score = 20;

    if (score > 0) results.push({ ...item, score });
  }

  return results.sort((a, b) => b.score - a.score).slice(0, MAX_RESULTS);
}

/** Resolve um ID salvo ("categoriaId/ferramentaId" — favoritos/histórico)
 * de volta pra ferramenta + categoria reais. `null` quando a ferramenta
 * não existe mais (ex.: renomeada/removida desde que foi salva). */
export function resolveToolRef(categories: Category[], id: string): SearchableTool | null {
  const [categoryId, toolId] = id.split('/');
  const category = categories.find((c) => c.id === categoryId);
  const tool = category?.tools.find((t) => t.id === toolId);
  if (!category || !tool) return null;
  return { categoryId: category.id, categoryLabel: category.label, tool };
}
