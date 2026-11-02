import { testRegex, type TestRegexResult } from './testRegex';

export const REGEX_TIMEOUT_MS = 2000;

/** Testa a regex num Web Worker, com limite de tempo. Na página, um padrão
 * catastrófico, como `(a+)+$` contra "aaaa…!", congelava a aba sem saída;
 * no worker, ele é encerrado com `terminate()` (ADR-090). Um worker novo
 * por teste: depois de encerrado, não dá para reaproveitar.
 *
 * Sem `Worker` (jsdom nos testes), roda direto na página. */
export function runRegex(pattern: string, flags: string, input: string): Promise<TestRegexResult> {
  if (typeof Worker === 'undefined') return Promise.resolve(testRegex(pattern, flags, input));

  return new Promise((resolve) => {
    const worker = new Worker(new URL('./regexWorker.ts', import.meta.url), { type: 'module' });
    const timer = setTimeout(() => {
      worker.terminate();
      resolve({
        ok: false,
        error: `A regex demorou mais de ${REGEX_TIMEOUT_MS / 1000} segundos e foi interrompida. Padrões como (a+)+ podem levar um tempo enorme em certos textos (backtracking catastrófico).`,
      });
    }, REGEX_TIMEOUT_MS);
    worker.onmessage = (event: MessageEvent<TestRegexResult>) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(event.data);
    };
    worker.postMessage({ pattern, flags, input });
  });
}
