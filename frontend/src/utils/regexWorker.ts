// Roda a regex fora da página (ADR-090): se ela travar, só este worker
// trava, e `runRegex` o encerra no limite de tempo.
import { testRegex } from './testRegex';

self.onmessage = (event: MessageEvent<{ pattern: string; flags: string; input: string }>) => {
  const { pattern, flags, input } = event.data;
  self.postMessage(testRegex(pattern, flags, input));
};
