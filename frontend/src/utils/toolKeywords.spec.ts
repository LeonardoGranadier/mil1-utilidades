import { CATEGORIES } from '../tools';
import { TOOL_KEYWORDS } from './toolKeywords';

describe('TOOL_KEYWORDS', () => {
  const existingIds = new Set(CATEGORIES.flatMap((category) => category.tools.map((tool) => `${category.id}/${tool.id}`)));

  it('only references tools that exist (catches renamed/removed ids)', () => {
    const orphans = Object.keys(TOOL_KEYWORDS).filter((id) => !existingIds.has(id));
    expect(orphans).toEqual([]);
  });

  it('covers every tool in the catalog', () => {
    const missing = [...existingIds].filter((id) => !(id in TOOL_KEYWORDS));
    expect(missing).toEqual([]);
  });

  it('does not list video platform names the downloader cannot serve (ADR-081)', () => {
    const all = Object.values(TOOL_KEYWORDS).flat().join(' ').toLowerCase();
    expect(all).not.toMatch(/youtube|instagram|tiktok/);
  });
});
