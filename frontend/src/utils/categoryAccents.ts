// Cor de destaque por categoria (ADR-053/055) — não existe em `tools.ts` de
// propósito: é um detalhe puramente visual (bordas/brilho/selos), não uma
// mudança na estrutura de dados usada em todo o catálogo. Compartilhado
// entre PopularToolsSection, InvestorOverview e o menu de categorias
// (App.tsx) pra manter a mesma cor de categoria em todo o site.
export const CATEGORY_ACCENTS: Record<string, string> = {
  links: '#22d3ee',
  imagens: '#f472b6',
  pdf: '#fb923c',
  'audio-video': '#38bdf8',
  'dev-tools': '#a78bfa',
  'matematica-financas': '#34d399',
  produtividade: '#f87171',
  utilitarios: '#fbbf24',
  investidor: '#60a5fa',
};

export const DEFAULT_CATEGORY_ACCENT = '#8b5cf6';

export function getCategoryAccent(categoryId: string): string {
  return CATEGORY_ACCENTS[categoryId] ?? DEFAULT_CATEGORY_ACCENT;
}

export function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
