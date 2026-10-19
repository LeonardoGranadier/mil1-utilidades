import { TOOL_SEO_CONTENT } from './seoContent';
import { CATEGORIES } from './tools';

const toolIds = new Set(CATEGORIES.flatMap((category) => category.tools.map((tool) => `${category.id}/${tool.id}`)));

describe('TOOL_SEO_CONTENT', () => {
  it('every PDF tool has content', () => {
    const pdf = CATEGORIES.find((category) => category.id === 'pdf')!;

    for (const tool of pdf.tools) {
      expect(TOOL_SEO_CONTENT[`pdf/${tool.id}`], `pdf/${tool.id}`).toBeDefined();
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
