import { TOOL_SEO_CONTENT } from './seoContent';
import { CATEGORIES } from './tools';

const toolIds = new Set(CATEGORIES.flatMap((category) => category.tools.map((tool) => `${category.id}/${tool.id}`)));

describe('TOOL_SEO_CONTENT', () => {
  // Categorias já cobertas pelo ADR-075 — cresce a cada rodada.
  it.each(['pdf', 'imagens', 'audio-video', 'utilitarios', 'matematica-financas', 'produtividade', 'dev-tools', 'geografia', 'investidor', 'links'])('every %s tool has content', (categoryId) => {
    const category = CATEGORIES.find((candidate) => candidate.id === categoryId)!;

    for (const tool of category.tools) {
      expect(TOOL_SEO_CONTENT[`${categoryId}/${tool.id}`], `${categoryId}/${tool.id}`).toBeDefined();
    }
  });

  it.each(Object.entries(TOOL_SEO_CONTENT))('%s points to real tools and is not empty', (id, content) => {
    expect(toolIds.has(id)).toBe(true);
    expect(content.intro.length).toBeGreaterThan(0);
    expect(content.steps.length).toBeGreaterThan(0);
    expect(content.faq.length).toBeGreaterThan(0);
    for (const related of content.related) {
      expect(toolIds.has(related), related).toBe(true);
      expect(related).not.toBe(id);
    }
  });
});
