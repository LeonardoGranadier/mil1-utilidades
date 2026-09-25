export type DiffLineType = 'equal' | 'added' | 'removed';

export interface DiffLine {
  type: DiffLineType;
  text: string;
}

export type DiffTextResult = { ok: true; lines: DiffLine[] } | { ok: false; error: string };

// Limite pensado pro pior caso da DP de LCS (O(linhas1 × linhas2)) não travar
// o navegador — 1000×1000 já é generoso pra comparar arquivos de texto/config
// reais, sem abrir espaço pra um input gigante congelar a aba.
const MAX_LINES = 1000;

/** Diff por linha (mesmo espírito do `git diff`/Myers diff), via LCS
 * (longest common subsequence) clássico: programação dinâmica pra achar
 * o maior conjunto de linhas iguais mantendo a ordem, depois um
 * backtrack que decide, linha a linha, se ela é igual, removida (só no
 * original) ou adicionada (só no modificado). */
export function diffText(original: string, modified: string): DiffTextResult {
  const a = original.split('\n');
  const b = modified.split('\n');

  if (a.length > MAX_LINES || b.length > MAX_LINES) {
    return { ok: false, error: `Cada texto pode ter no máximo ${MAX_LINES} linhas.` };
  }

  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));

  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      lines.push({ type: 'equal', text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({ type: 'removed', text: a[i] });
      i++;
    } else {
      lines.push({ type: 'added', text: b[j] });
      j++;
    }
  }
  while (i < n) {
    lines.push({ type: 'removed', text: a[i] });
    i++;
  }
  while (j < m) {
    lines.push({ type: 'added', text: b[j] });
    j++;
  }

  return { ok: true, lines };
}
