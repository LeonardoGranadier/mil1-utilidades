// Cor de destaque por categoria (ADR-053/055) — não existe em `tools.ts` de
// propósito: é um detalhe puramente visual (bordas/brilho/selos), não uma
// mudança na estrutura de dados usada em todo o catálogo. Compartilhado
// entre PopularToolsSection, InvestorOverview e o menu de categorias
// (App.tsx) pra manter a mesma cor de categoria em todo o site.
// Tema Matrix (ADR-072, escolha do dono do projeto: "tudo verde"): todas as
// categorias usam o mesmo verde. O mapa continua existindo, então dá pra
// voltar a diferenciar uma categoria mudando só a cor dela aqui.
export const MATRIX_GREEN = '#00ff41';

export const CATEGORY_ACCENTS: Record<string, string> = {
  links: MATRIX_GREEN,
  imagens: MATRIX_GREEN,
  pdf: MATRIX_GREEN,
  'audio-video': MATRIX_GREEN,
  'dev-tools': MATRIX_GREEN,
  'matematica-financas': MATRIX_GREEN,
  produtividade: MATRIX_GREEN,
  utilitarios: MATRIX_GREEN,
  geografia: MATRIX_GREEN,
  investidor: MATRIX_GREEN,
};

export const DEFAULT_CATEGORY_ACCENT = MATRIX_GREEN;

export function getCategoryAccent(categoryId: string): string {
  return CATEGORY_ACCENTS[categoryId] ?? DEFAULT_CATEGORY_ACCENT;
}

export function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
