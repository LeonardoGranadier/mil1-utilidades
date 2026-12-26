interface RawJson {
  rawJSON?: (text: string) => unknown;
  isRawJSON?: (value: unknown) => boolean;
}
const rawJson = JSON as RawJson;

/** `JSON.parse` que guarda o texto do número quando ele mudaria:
 * 12345678901234567890 virava 12345678901234567000, e 1.10 virava 1.1
 * (ADR-127). Navegador antigo, sem `JSON.rawJSON`, lê como antes. */
export function parseJsonKeepingNumbers(input: string): unknown {
  const keepNumber = (_key: string, value: unknown, context?: { source?: string }) =>
    typeof value === 'number' && rawJson.rawJSON && context?.source !== undefined && String(value) !== context.source
      ? rawJson.rawJSON(context.source)
      : value;
  return JSON.parse(input, keepNumber);
}

/** O texto de um número guardado por `parseJsonKeepingNumbers`, ou `null`. */
export const rawNumberText = (value: unknown): string | null => (rawJson.isRawJSON?.(value) ? JSON.stringify(value) : null);
