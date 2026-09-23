import { useState } from 'react';
import { getIpLocation, type IpLocation } from '../../services/utilities';
import './IpLookupForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: IpLocation } | { phase: 'error'; message: string };

export function IpLookupForm() {
  const [ip, setIp] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });

    try {
      const data = await getIpLocation(ip);
      setState({ phase: 'result', data });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="ip-lookup-form">
      <h3>Localizador de IP</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="ip-lookup-input" className="sr-only">
          Endereço IP
        </label>
        <input
          id="ip-lookup-input"
          type="text"
          required
          placeholder="8.8.8.8 ou 2001:4860:4860::8888"
          value={ip}
          onChange={(event) => setIp(event.target.value)}
        />
        <button type="submit" disabled={isBusy}>
          {isBusy ? 'Consultando…' : 'Consultar'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <p className="location">
            {state.data.city}, {state.data.region} — {state.data.country}
          </p>
          <p>Provedor: {state.data.isp}</p>
          <p>Fuso horário: {state.data.timezoneId}</p>
          <p className="coords">
            {state.data.latitude.toFixed(4)}, {state.data.longitude.toFixed(4)}
          </p>
        </div>
      )}

      <p className="hint">
        Localização aproximada, baseada no bloco de rede do IP — não é a posição exata de um dispositivo. Fonte:
        ipwho.is (dados públicos, sem custo).
      </p>
    </section>
  );
}
