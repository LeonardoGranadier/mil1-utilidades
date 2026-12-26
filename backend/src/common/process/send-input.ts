import type { ChildProcessWithoutNullStreams } from 'node:child_process';

/** Manda `input` para o processo filho e fecha a entrada. O programa pode
 * terminar sem ler tudo; quem diz se deu certo é o código de saída, tratado
 * no `close` de cada chamada (ADR-124). */
export function sendInput(child: ChildProcessWithoutNullStreams, input: Buffer): void {
  child.stdin.on('error', () => {});
  child.stdin.end(input);
}
