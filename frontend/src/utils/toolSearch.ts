import type { Category, Tool } from '../tools';
import { translateCategoryLabel, type Language } from './i18n';
import { TOOL_KEYWORDS } from './toolKeywords';
import { translateToolLabel, translateToolSubtitle } from './toolTranslations';

export interface SearchableTool {
  categoryId: string;
  categoryLabel: string;
  tool: Tool;
  /** Sinônimos extras (ADR-081, `toolKeywords.ts`), já normalizados. */
  keywords?: string[];
}

export interface SearchResult extends SearchableTool {
  score: number;
}

// 16 (era 8 até o ADR-081 e 12 até o ADR-086): a categoria PDF sozinha tem
// 14 ferramentas — buscar "pdf" cortava parte delas. A lista do SearchBar já
// rola (max-height).
const MAX_RESULTS = 16;

/** Palavras que não ajudam a achar ferramenta nenhuma numa frase como
 * "preciso tirar o fundo de uma foto" — sobram "tirar", "fundo", "foto". */
const STOPWORDS = new Set([
  // PT
  'a', 'o', 'as', 'os', 'um', 'uma', 'uns', 'umas', 'de', 'da', 'do', 'das', 'dos', 'em', 'no', 'na', 'nos', 'nas',
  'e', 'ou', 'com', 'sem', 'por', 'para', 'pra', 'pro', 'que', 'meu', 'minha', 'meus', 'minhas', 'seu', 'sua', 'esse',
  'essa', 'este', 'esta', 'isso', 'eu', 'me', 'quero', 'queria', 'preciso', 'gostaria', 'como', 'posso', 'consigo',
  'fazer', 'algum', 'alguma', 'ferramenta', 'online', 'gratis', 'gratuito', 'tenho', 'ter', 'saber', 'descobrir',
  // Palavras de pergunta não apontam pra ferramenta nenhuma — "quanto custa
  // um carro usado" puxava porcentagem ("quanto é") e contagem regressiva
  // ("quanto falta") para cima da FIPE. Frases inteiras como "quantos anos"
  // continuam achando a ferramenta pela camada da frase.
  'quanto', 'quanta', 'quantos', 'quantas', 'qual', 'quais', 'onde', 'quando', 'porque',
  // EN
  'the', 'an', 'of', 'to', 'in', 'on', 'for', 'with', 'from', 'into', 'and', 'or', 'my', 'i', 'want', 'need', 'how',
  'can', 'tool', 'free', 'what', 'which', 'where', 'when',
]);

/** Achata as categorias em uma lista plana de ferramentas pesquisáveis —
 * construída uma vez (as categorias são estáticas em tempo de execução),
 * não recalculada a cada tecla digitada. */
export function buildSearchIndex(categories: Category[]): SearchableTool[] {
  return categories.flatMap((category) =>
    category.tools.map((tool) => ({
      categoryId: category.id,
      categoryLabel: category.label,
      tool,
      keywords: (TOOL_KEYWORDS[`${category.id}/${tool.id}`] ?? []).map(normalize),
    })),
  );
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

/** Quebra em palavras e tira o plural simples ("videos" → "video", "fotos"
 * → "foto") — o suficiente pra singular/plural se acharem sem um stemmer de
 * verdade. Palavras curtas (≤3) ficam como estão ("gps", "mes"). */
function toWords(normalizedText: string): string[] {
  return normalizedText
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((word) => (word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word));
}

/** Uma palavra da busca bate com uma palavra do texto se forem iguais ou,
 * a partir de 4 letras, se for o começo dela ("compri" → "comprimir").
 * Abaixo de 4 letras exige igualdade — senão "cor" acharia "cortar". */
function wordMatches(queryWord: string, words: string[]): boolean {
  return words.some((word) => word === queryWord || (queryWord.length >= 4 && word.startsWith(queryWord)));
}

// Peso de cada campo na busca por palavras — nome pesa mais que sinônimo,
// que pesa mais que categoria/subtítulo.
const WORD_WEIGHTS = { label: 30, keyword: 25, category: 15, subtitle: 10 } as const;
// Teto da busca por palavras: 44, abaixo do degrau "a frase contém uma
// palavra-chave composta" (45). Correspondência forte de frase sempre vence.
// Era 55 — e uma palavra solta ("ano", de "ano novo") passava na frente da
// frase inteira "quantos anos" (45) da calculadora de idade.
const MAX_WORD_SCORE = 44;
// Um resultado só da busca por palavras precisa de ao menos 60% da melhor
// nota da busca — senão uma frase como "tirar o fundo de uma foto" traz o
// remover-fundo (49) seguido de 11 ferramentas que só bateram em "foto" (15).
const WORD_MATCH_MIN_RATIO = 0.6;

/** Busca em duas camadas:
 *
 * 1. Frase inteira (comportamento original do ADR-038): nome exato (100) >
 *    nome começa com (80) > nome contém (60) > palavra-chave contém (50,
 *    ADR-081) > a frase contém uma palavra-chave composta inteira (45,
 *    ADR-081) > categoria contém (40) > subtítulo contém (20).
 * 2. Palavra por palavra (ADR-081), só quando a frase inteira não bateu:
 *    tira as stopwords ("preciso tirar o fundo de uma foto" → tirar, fundo,
 *    foto), soma o melhor peso de cada palavra e escala até 44. Uma
 *    ferramenta que bate com mais palavras fica na frente — não exige todas,
 *    porque frases naturais quase sempre têm alguma palavra que não está em
 *    lugar nenhum.
 *
 * Ordena pela pontuação e limita a `MAX_RESULTS`.
 *
 * `language` (ADR-067) — busca contra o texto *exibido* (nome/subtítulo/
 * categoria traduzidos quando `language === 'en'`, não o original em PT) —
 * sem isso, digitar "compress" com o site em EN não acharia "Compress PDF"
 * porque o índice só conhecia o nome em PT ("Comprimir PDF"). As
 * palavras-chave valem nos dois idiomas. */
export function searchTools(index: SearchableTool[], query: string, language: Language = 'pt'): SearchResult[] {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return [];

  const queryWords = toWords(normalizedQuery).filter((word) => !STOPWORDS.has(word));
  // A frase digitada *contém* uma palavra-chave composta inteira ("quantos
  // anos eu tenho" ⊃ "quantos anos") — sinal forte, vale 45. Só compostas e
  // com borda de palavra, senão "pix" bateria dentro de "pixel".
  const paddedQuery = ` ${normalizedQuery.split(/[^a-z0-9]+/).filter(Boolean).join(' ')} `;

  const results: (SearchResult & { byWords: boolean; wordScore: number })[] = [];
  for (const item of index) {
    const label = normalize(translateToolLabel(language, item.categoryId, item.tool.id, item.tool.label));
    const category = normalize(translateCategoryLabel(language, item.categoryId, item.categoryLabel));
    const subtitle = normalize(translateToolSubtitle(language, item.categoryId, item.tool.id, item.tool.subtitle));
    const keywords = item.keywords ?? [];

    // Nota palavra por palavra — calculada sempre: é a nota principal
    // quando a frase inteira não bateu, e o critério de desempate quando
    // bateu ("diminuir tamanho do pdf": imagem e PDF empatam em 45 pela
    // palavra-chave; "pdf" no nome desempata a favor do Comprimir PDF).
    let wordScore = 0;
    if (queryWords.length > 0) {
      const fields = {
        label: toWords(label),
        keyword: keywords.flatMap(toWords),
        category: toWords(category),
        subtitle: toWords(subtitle),
      };
      let total = 0;
      for (const word of queryWords) {
        const field = (Object.keys(WORD_WEIGHTS) as (keyof typeof WORD_WEIGHTS)[]).find((name) => wordMatches(word, fields[name]));
        if (field) total += WORD_WEIGHTS[field];
      }
      if (total > 0) wordScore = Math.max(1, Math.round((MAX_WORD_SCORE * total) / (WORD_WEIGHTS.label * queryWords.length)));
    }

    let score = 0;
    let byWords = false;
    if (label === normalizedQuery) score = 100;
    else if (label.startsWith(normalizedQuery)) score = 80;
    else if (label.includes(normalizedQuery)) score = 60;
    else if (keywords.some((keyword) => keyword.includes(normalizedQuery))) score = 50;
    else if (paddedQuery && keywords.some((keyword) => keyword.includes(' ') && paddedQuery.includes(` ${keyword} `))) score = 45;
    else if (category.includes(normalizedQuery)) score = 40;
    else if (subtitle.includes(normalizedQuery)) score = 20;
    else if (wordScore > 0) {
      score = wordScore;
      byWords = true;
    }

    if (score > 0) results.push({ ...item, score, byWords, wordScore });
  }

  const best = Math.max(0, ...results.map((r) => r.score));
  return results
    .filter((r) => !r.byWords || r.score >= best * WORD_MATCH_MIN_RATIO)
    .sort((a, b) => b.score - a.score || b.wordScore - a.wordScore)
    .slice(0, MAX_RESULTS)
    .map(({ byWords: _byWords, wordScore: _wordScore, ...result }) => result);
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
