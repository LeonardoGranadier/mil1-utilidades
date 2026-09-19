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
      for (let page = start; page <= end; page++) {
        pages.push(page);
      }
      continue;
    }

    if (/^\d+$/.test(part)) {
      pages.push(Number(part));
      continue;
    }

    throw new Error(`Não entendi "${part}". Use números ou intervalos como 1,3,5-7.`);
  }

  if (pages.length === 0) {
    throw new Error('Selecione ao menos uma página.');
  }

  for (const page of pages) {
    if (page < 1 || page > totalPages) {
      throw new Error(`Página ${page} não existe neste PDF (ele tem ${totalPages} página${totalPages === 1 ? '' : 's'}).`);
    }
  }

  return pages.map((page) => page - 1);
}
