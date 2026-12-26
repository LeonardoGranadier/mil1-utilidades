// Uma página pode aparecer mais de uma vez ("1,1,2"), até este total (ADR-122).
const MAX_SELECTED_PAGES = 2000;

/**
 * Faz o parse de uma seleção de páginas no formato "1,3,5-7" (1-indexado,
 * como um usuário digitaria) e devolve os índices 0-indexados que o
 * @cantoo/pdf-lib espera, na ordem informada (permite reordenar/repetir).
 *
 * Lança Error com mensagem segura para mostrar ao usuário em caso de
 * formato inválido ou página fora do intervalo do PDF.
 */
export function parsePageSelection(input: string, totalPages: number): number[] {
  const trimmed = input.trim();

  if (!trimmed) {
    throw new Error('Selecione ao menos uma página.');
  }

  const pages: number[] = [];
  const limit = Math.max(MAX_SELECTED_PAGES, totalPages);
  // Confere antes de montar a lista (ADR-122).
  const requireExisting = (page: number) => {
    if (page < 1 || page > totalPages) {
      throw new Error(`Página ${page} não existe neste PDF (ele tem ${totalPages} página${totalPages === 1 ? '' : 's'}).`);
    }
  };
  const requireRoom = (count: number) => {
    if (pages.length + count > limit) throw new Error(`No máximo ${limit} páginas por vez.`);
  };

  for (const rawPart of trimmed.split(',')) {
    const part = rawPart.trim();
    if (!part) {
      continue;
    }

    const rangeMatch = /^(\d+)-(\d+)$/.exec(part);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (end < start) {
        throw new Error(`Intervalo de páginas inválido: "${part}".`);
      }
      requireExisting(start);
      requireExisting(end);
      requireRoom(end - start + 1);
      for (let page = start; page <= end; page++) {
        pages.push(page);
      }
      continue;
    }

    if (/^\d+$/.test(part)) {
      requireExisting(Number(part));
      requireRoom(1);
      pages.push(Number(part));
      continue;
    }

    throw new Error(`Não entendi "${part}". Use números ou intervalos como 1,3,5-7.`);
  }

  if (pages.length === 0) {
    throw new Error('Selecione ao menos uma página.');
  }

  return pages.map((page) => page - 1);
}
