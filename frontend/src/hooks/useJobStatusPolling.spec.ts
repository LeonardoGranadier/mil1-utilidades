import { renderHook, waitFor } from '@testing-library/react';
import { useJobStatusPolling } from './useJobStatusPolling';

interface FakeStatus {
  status: 'queued' | 'processing' | 'completed' | 'failed';
  message?: string;
  text?: string;
}

describe('useJobStatusPolling', () => {
  it('does nothing while jobId is null', () => {
    const fetchStatus = vi.fn();
    const onCompleted = vi.fn();
    const onFailed = vi.fn();

    renderHook(() => useJobStatusPolling<FakeStatus>(null, fetchStatus, onCompleted, onFailed));

    expect(fetchStatus).not.toHaveBeenCalled();
  });

  it('polls once and calls onCompleted when the job is already completed', async () => {
    const fetchStatus = vi.fn().mockResolvedValue({ status: 'completed', text: 'ok' } satisfies FakeStatus);
    const onCompleted = vi.fn();
    const onFailed = vi.fn();

    renderHook(() => useJobStatusPolling<FakeStatus>('job-1', fetchStatus, onCompleted, onFailed));

    await waitFor(() => expect(onCompleted).toHaveBeenCalledWith({ status: 'completed', text: 'ok' }));
    expect(fetchStatus).toHaveBeenCalledWith('job-1');
    expect(fetchStatus).toHaveBeenCalledTimes(1);
    expect(onFailed).not.toHaveBeenCalled();
  });

  it('calls onFailed with the backend message when the job fails', async () => {
    const fetchStatus = vi.fn().mockResolvedValue({ status: 'failed', message: 'deu ruim' } satisfies FakeStatus);
    const onCompleted = vi.fn();
    const onFailed = vi.fn();

    renderHook(() => useJobStatusPolling<FakeStatus>('job-1', fetchStatus, onCompleted, onFailed));

    await waitFor(() => expect(onFailed).toHaveBeenCalledWith('deu ruim'));
    expect(onCompleted).not.toHaveBeenCalled();
  });

  it('falls back to a generic message when a failed status has none', async () => {
    const fetchStatus = vi.fn().mockResolvedValue({ status: 'failed' } satisfies FakeStatus);
    const onFailed = vi.fn();

    renderHook(() => useJobStatusPolling<FakeStatus>('job-1', fetchStatus, vi.fn(), onFailed));

    await waitFor(() => expect(onFailed).toHaveBeenCalledWith('Não foi possível processar.'));
  });

  it('calls onFailed when fetchStatus itself rejects', async () => {
    const fetchStatus = vi.fn().mockRejectedValue(new Error('rede caiu'));
    const onFailed = vi.fn();

    renderHook(() => useJobStatusPolling<FakeStatus>('job-1', fetchStatus, vi.fn(), onFailed));

    await waitFor(() => expect(onFailed).toHaveBeenCalledWith('rede caiu'));
  });

  it('keeps polling at the given interval through non-terminal statuses', async () => {
    const fetchStatus = vi
      .fn()
      .mockResolvedValueOnce({ status: 'queued' } satisfies FakeStatus)
      .mockResolvedValueOnce({ status: 'processing' } satisfies FakeStatus)
      .mockResolvedValueOnce({ status: 'completed', text: 'pronto' } satisfies FakeStatus);
    const onCompleted = vi.fn();

    // Intervalo curto (10ms) pra não deixar o teste lento — o valor em si
    // não é o que está sendo verificado, só que o polling continua até um
    // status terminal (mesmo racional do teste equivalente em
    // TranscribeAudioForm.spec.tsx, que usa timers reais).
    renderHook(() => useJobStatusPolling<FakeStatus>('job-1', fetchStatus, onCompleted, vi.fn(), 10));

    await waitFor(() => expect(fetchStatus).toHaveBeenCalledTimes(3), { timeout: 3000 });
    await waitFor(() => expect(onCompleted).toHaveBeenCalledWith({ status: 'completed', text: 'pronto' }));
  });

  it('stops polling (no more calls) after unmount', async () => {
    let resolveFirst: (value: FakeStatus) => void = () => {};
    const fetchStatus = vi.fn().mockImplementation(
      () =>
        new Promise<FakeStatus>((resolve) => {
          resolveFirst = resolve;
        }),
    );

    const { unmount } = renderHook(() => useJobStatusPolling<FakeStatus>('job-1', fetchStatus, vi.fn(), vi.fn(), 10));

    await waitFor(() => expect(fetchStatus).toHaveBeenCalledTimes(1));
    unmount();
    resolveFirst({ status: 'queued' });

    // Depois do unmount, mesmo a 1ª chamada em andamento resolvendo, não
    // deve agendar uma 2ª consulta.
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(fetchStatus).toHaveBeenCalledTimes(1);
  });

  it('restarts polling when jobId changes', async () => {
    const fetchStatus = vi.fn().mockResolvedValue({ status: 'completed', text: 'ok' } satisfies FakeStatus);
    const onCompleted = vi.fn();

    const { rerender } = renderHook(({ jobId }) => useJobStatusPolling<FakeStatus>(jobId, fetchStatus, onCompleted, vi.fn()), {
      initialProps: { jobId: 'job-1' as string | null },
    });

    await waitFor(() => expect(fetchStatus).toHaveBeenCalledWith('job-1'));

    rerender({ jobId: 'job-2' });

    await waitFor(() => expect(fetchStatus).toHaveBeenCalledWith('job-2'));
  });
});
