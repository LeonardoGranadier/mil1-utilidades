import { useEffect, useState } from 'react';
import { getHealth } from './services/health';
import type { HealthStatus } from './types/health';
import './App.css';

type ApiState =
  | { phase: 'loading' }
  | { phase: 'ok'; data: HealthStatus }
  | { phase: 'error'; message: string };

function App() {
  const [state, setState] = useState<ApiState>({ phase: 'loading' });

  useEffect(() => {
    getHealth()
      .then((data) => setState({ phase: 'ok', data }))
      .catch((error: unknown) =>
        setState({
          phase: 'error',
          message: error instanceof Error ? error.message : 'Erro desconhecido',
        }),
      );
  }, []);

  return (
    <main className="status-card">
      <h1>Mil1 Utilidades</h1>
      <p>Verificação de comunicação frontend ↔ API</p>

      {state.phase === 'loading' && <p>Consultando /api/v1/health…</p>}

      {state.phase === 'ok' && (
        <p className="ok">
          API online — status: <code>{state.data.status}</code> em{' '}
          <code>{state.data.timestamp}</code>
        </p>
      )}

      {state.phase === 'error' && (
        <p className="error">Falha ao contatar a API: {state.message}</p>
      )}
    </main>
  );
}

export default App;
