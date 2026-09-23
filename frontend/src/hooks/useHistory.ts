import { useCallback, useState } from 'react';
import { clearHistory, getHistory, recordVisit, type HistoryEntry } from '../utils/history';

/** Camada reativa fina sobre `utils/history.ts` — mesmo espírito do
 * `useFavorites`. `record` não é chamado automaticamente aqui (quem decide
 * quando uma "visita" conta é quem usa o hook — ver `App.tsx`). */
export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>(getHistory);

  const record = useCallback((id: string) => {
    setHistory(recordVisit(id));
  }, []);

  const clear = useCallback(() => {
    clearHistory();
    setHistory([]);
  }, []);

  return { history, record, clear };
}
