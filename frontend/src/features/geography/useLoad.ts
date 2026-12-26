import { useEffect, useState } from 'react';

/** Busca de novo quando `key` muda; `null` não busca nada. `load` precisa ser
 * uma função fixa, fora do componente. */
export function useLoad<T>(key: string | null, load: (key: string) => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  // A resposta guarda de qual pedido veio, para nunca valer por outro lugar.
  const [answer, setAnswer] = useState<{ request: string; data: T | null } | null>(null);
  const request = `${key}#${attempt}`;

  useEffect(() => {
    if (key === null) return;
    let stopped = false;
    load(key).then(
      (data) => {
        if (!stopped) setAnswer({ request, data });
      },
      () => {
        if (!stopped) setAnswer({ request, data: null });
      },
    );
    return () => {
      stopped = true;
    };
  }, [key, request, load]);

  const current = key !== null && answer?.request === request ? answer : null;
  return {
    data: current?.data ?? null,
    failed: current !== null && current.data === null,
    retry: () => setAttempt((value) => value + 1),
  };
}
