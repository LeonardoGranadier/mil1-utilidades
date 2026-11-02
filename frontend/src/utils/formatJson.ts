export type FormatJsonResult = { ok: true; output: string } | { ok: false; error: string };

/** Formata (indentado) ou minifica um JSON, validando no processo.
 *
 * `JSON.parse` só valida. A saída é o **texto original reindentado**, sem
 * passar por `JSON.stringify`, que mudava os dados sem avisar: número
 * grande arredondado (12345678901234567890 → 12345678901234567000), "1.10"
 * virando 1.1, "1e2" virando 100 e chave repetida sumindo (ADR-089). Um
 * formatador não pode alterar o que formata. */
export function formatJson(input: string, mode: 'pretty' | 'minify' = 'pretty'): FormatJsonResult {
  try {
    JSON.parse(input);
  } catch (error) {
    // A mensagem do navegador vem em inglês e muda entre navegadores; o
    // prefixo deixa claro o que aconteceu, e a posição continua útil.
    return { ok: false, error: `JSON inválido: ${error instanceof Error ? error.message : 'não foi possível ler.'}` };
  }
  return { ok: true, output: reindent(input, mode === 'pretty' ? '  ' : null) };
}

/** Reescreve um JSON **já validado** trocando só o espaço fora das strings.
 * `indent` nulo minifica. Strings são copiadas como estão, inclusive os
 * escapes (`é`, `\"`). `{}` e `[]` vazios ficam numa linha só, como no
 * `JSON.stringify`. */
function reindent(json: string, indent: string | null): string {
  let out = '';
  let depth = 0;
  const newline = () => (indent === null ? '' : `\n${indent.repeat(depth)}`);

  for (let i = 0; i < json.length; i++) {
    const char = json[i];

    if (char === '"') {
      let end = i + 1;
      while (json[end] !== '"') end += json[end] === '\\' ? 2 : 1;
      out += json.slice(i, end + 1);
      i = end;
    } else if (char === '{' || char === '[') {
      const close = char === '{' ? '}' : ']';
      let next = i + 1;
      while (/\s/.test(json[next])) next++;
      if (json[next] === close) {
        out += char + close;
        i = next;
      } else {
        depth++;
        out += char + newline();
      }
    } else if (char === '}' || char === ']') {
      depth--;
      out += newline() + char;
    } else if (char === ',') {
      out += ',' + newline();
    } else if (char === ':') {
      out += indent === null ? ':' : ': ';
    } else if (!/\s/.test(char)) {
      out += char;
    }
  }
  return out;
}
