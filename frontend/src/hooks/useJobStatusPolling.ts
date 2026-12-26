import { useEffect, useRef } from 'react';
import { translateServerMessage } from '../services/serverMessages';
import type { JobStatusLike } from '../types/job';

const DEFAULT_POLL_INTERVAL_MS = 1500;

/**
 * Consulta `fetchStatus(jobId)` repetidamente até o status virar "completed"
 * ou "failed" — mesmo padrão das 6 filas assíncronas do backend (ADR-019/
 * ADR-020). onCompleted/onFailed não precisam ser memoizados pelo chamador
 * (guardados em ref) — só `jobId` reinicia o polling.
 */
export function useJobStatusPolling<TStatus extends JobStatusLike>(
  jobId: string | null,
  fetchStatus: (jobId: string) => Promise<TStatus>,
  onCompleted: (status: TStatus) => void,
  onFailed: (message: string) => void,
  intervalMs = DEFAULT_POLL_INTERVAL_MS,
): void {
  const onCompletedRef = useRef(onCompleted);
  const onFailedRef = useRef(onFailed);

  // Atualiza as refs depois da renderização (não durante), evitando o efeito
  // colateral de escrever em ref.current no corpo do componente.
  useEffect(() => {
    onCompletedRef.current = onCompleted;
    onFailedRef.current = onFailed;
  });

  useEffect(() => {
    if (!jobId) {
      return;
    }

    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout>;

    async function poll() {
      try {
        const result = await fetchStatus(jobId!);
        if (cancelled) {
          return;
        }

        if (result.status === 'completed') {
          onCompletedRef.current(result);
          return;
        }
        if (result.status === 'failed') {
          onFailedRef.current(translateServerMessage(result.message ?? 'Não foi possível processar.'));
          return;
        }

        timeoutId = setTimeout(poll, intervalMs);
      } catch (error) {
        if (!cancelled) {
          onFailedRef.current(error instanceof Error ? error.message : 'Erro desconhecido');
        }
      }
    }

    poll();

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
    // onCompleted/onFailed de propósito fora da lista de dependências — são
    // lidos via ref (acima), só jobId/fetchStatus/intervalMs reiniciam o polling.
  }, [jobId, fetchStatus, intervalMs]);
}
