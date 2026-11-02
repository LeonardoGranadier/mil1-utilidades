import { runRegex } from './runRegex';

// ADR-090: a regex rodava na página; um padrão catastrófico, como (a+)+$,
// congelava a aba. Agora roda num Web Worker, encerrado se passar do limite.
describe('runRegex', () => {
  const original = globalThis.Worker;
  afterEach(() => {
    globalThis.Worker = original;
    vi.useRealTimers();
  });

  it('runs on the page when there is no Worker (tests, old browsers)', async () => {
    // @ts-expect-error -- simulando ambiente sem Worker
    globalThis.Worker = undefined;
    await expect(runRegex('\\d', 'g', 'a1')).resolves.toMatchObject({ ok: true, total: 1 });
  });

  it('answers with what the worker sends back', async () => {
    class EchoWorker {
      onmessage: ((event: MessageEvent) => void) | null = null;
      terminate = vi.fn();
      postMessage() {
        queueMicrotask(() => this.onmessage?.({ data: { ok: true, matches: [], total: 0 } } as MessageEvent));
      }
    }
    globalThis.Worker = EchoWorker as unknown as typeof Worker;
    await expect(runRegex('x', 'g', 'a')).resolves.toEqual({ ok: true, matches: [], total: 0 });
  });

  it('stops a worker that takes too long and says why', async () => {
    vi.useFakeTimers();
    const terminate = vi.fn();
    class StuckWorker {
      onmessage = null;
      terminate = terminate;
      postMessage() {}
    }
    globalThis.Worker = StuckWorker as unknown as typeof Worker;

    const pending = runRegex('(a+)+$', 'g', 'a'.repeat(40) + '!');
    await vi.advanceTimersByTimeAsync(2000);

    await expect(pending).resolves.toEqual({
      ok: false,
      error: 'A regex demorou mais de 2 segundos e foi interrompida. Padrões como (a+)+ podem levar um tempo enorme em certos textos (backtracking catastrófico).',
    });
    expect(terminate).toHaveBeenCalled();
  });
});
