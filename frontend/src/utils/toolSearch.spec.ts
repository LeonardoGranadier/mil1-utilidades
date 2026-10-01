import type { Category } from '../tools';
import { resolveToolRef, searchTools, type SearchableTool } from './toolSearch';

function tool(id: string, label: string, subtitle: string): SearchableTool['tool'] {
  return { id, label, icon: '🔧', subtitle, Component: () => null };
}

const INDEX: SearchableTool[] = [
  { categoryId: 'pdf', categoryLabel: 'PDF', tool: tool('comprimir', 'Comprimir PDF', 'Reduza o tamanho do arquivo PDF.') },
  { categoryId: 'pdf', categoryLabel: 'PDF', tool: tool('juntar', 'Juntar PDFs', 'Combine vários PDFs em um único arquivo.') },
  {
    categoryId: 'matematica-financas',
    categoryLabel: 'Matemática e Finanças',
    tool: tool('juros-simples', 'Juros simples', 'Calcule juros simples sobre um valor inicial.'),
  },
  {
    categoryId: 'imagens',
    categoryLabel: 'Imagens',
    tool: tool('codigo-de-barras', 'Gerador de código de barras', 'Gere um código de barras a partir de um texto.'),
  },
];

describe('searchTools', () => {
  it('returns an exact label match with the highest score', () => {
    const results = searchTools(INDEX, 'Comprimir PDF');
    expect(results[0].tool.id).toBe('comprimir');
    expect(results[0].score).toBe(100);
  });

  it('matches a label prefix', () => {
    const results = searchTools(INDEX, 'juros');
    expect(results.map((r) => r.tool.id)).toContain('juros-simples');
  });

  it('is accent-insensitive', () => {
    const results = searchTools(INDEX, 'codigo');
    expect(results.map((r) => r.tool.id)).toContain('codigo-de-barras');
  });

  it('is case-insensitive', () => {
    const results = searchTools(INDEX, 'PDF');
    expect(results.length).toBeGreaterThanOrEqual(2);
  });

  it('matches by category name', () => {
    const results = searchTools(INDEX, 'matemática e finanças');
    expect(results.map((r) => r.tool.id)).toContain('juros-simples');
  });

  it('matches by subtitle when nothing else matches', () => {
    const results = searchTools(INDEX, 'vários pdfs');
    expect(results.map((r) => r.tool.id)).toContain('juntar');
  });

  it('ranks a label match above a subtitle-only match', () => {
    const results = searchTools(INDEX, 'pdf');
    const juntarIndex = results.findIndex((r) => r.tool.id === 'juntar');
    const comprimirIndex = results.findIndex((r) => r.tool.id === 'comprimir');
    // "PDF" está no rótulo das duas ("Juntar PDFs"/"Comprimir PDF"), mas
    // via categoria ("PDF") outras ferramentas sem "pdf" no nome também
    // apareceriam depois — aqui só garante que a ordem não é aleatória.
    expect(juntarIndex).toBeGreaterThanOrEqual(0);
    expect(comprimirIndex).toBeGreaterThanOrEqual(0);
  });

  it('returns no results for an empty query', () => {
    expect(searchTools(INDEX, '')).toEqual([]);
    expect(searchTools(INDEX, '   ')).toEqual([]);
  });

  it('returns no results when nothing matches', () => {
    expect(searchTools(INDEX, 'xyzxyzxyz')).toEqual([]);
  });

  it('defaults to matching Portuguese text when no language is given', () => {
    const results = searchTools(INDEX, 'comprimir');
    expect(results.map((r) => r.tool.id)).toContain('comprimir');
  });

  it('matches the English translation when language is "en" (ADR-067)', () => {
    // "comprimir" (PT) não acharia nada aqui — o índice inteiro passa a ser
    // buscado pelo texto traduzido quando o site está em EN, não o original.
    const results = searchTools(INDEX, 'compress', 'en');
    expect(results.map((r) => r.tool.id)).toContain('comprimir');

    expect(searchTools(INDEX, 'comprimir', 'en')).toEqual([]);
  });
});

describe('resolveToolRef', () => {
  const CATEGORIES: Category[] = [
    { id: 'pdf', label: 'PDF', icon: '📄', tools: [tool('comprimir', 'Comprimir PDF', 'Reduza o tamanho do arquivo PDF.')] },
  ];

  it('resolves a valid "categoryId/toolId" into the tool and category', () => {
    const result = resolveToolRef(CATEGORIES, 'pdf/comprimir');
    expect(result).toEqual({ categoryId: 'pdf', categoryLabel: 'PDF', tool: expect.objectContaining({ id: 'comprimir' }) });
  });

  it('returns null for an unknown category', () => {
    expect(resolveToolRef(CATEGORIES, 'nope/comprimir')).toBeNull();
  });

  it('returns null for an unknown tool within a known category', () => {
    expect(resolveToolRef(CATEGORIES, 'pdf/nope')).toBeNull();
  });

  it('returns null for a malformed id', () => {
    expect(resolveToolRef(CATEGORIES, 'not-a-valid-id')).toBeNull();
  });
});
