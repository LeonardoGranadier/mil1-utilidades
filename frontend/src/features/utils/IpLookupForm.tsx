import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getIpLocation, type IpLocation } from '../../services/utilities';
import './IpLookupForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: IpLocation } | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Localizador de IP',
    address: 'Endereço IP',
    placeholder: '8.8.8.8 ou 2001:4860:4860::8888',
    submit: 'Consultar',
    submitting: 'Consultando…',
    unknownError: 'Erro desconhecido',
    provider: 'Provedor',
    timezone: 'Fuso horário',
    hint: 'Localização aproximada, baseada no bloco de rede do IP — não é a posição exata de um dispositivo. Fonte: ipwho.is (dados públicos, sem custo).',
  },
  en: {
    heading: 'IP locator',
    address: 'IP address',
    placeholder: '8.8.8.8 or 2001:4860:4860::8888',
    submit: 'Look up',
    submitting: 'Looking up…',
    unknownError: 'Unknown error',
    provider: 'Provider',
    timezone: 'Time zone',
    hint: 'Approximate location, based on the IP network block. It is not the exact position of a device. Source: ipwho.is (public data, free).',
  },
};

export function IpLookupForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [ip, setIp] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });

    try {
      const data = await getIpLocation(ip);
      setState({ phase: 'result', data });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="ip-lookup-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="ip-lookup-input" className="sr-only">
          {t.address}
        </label>
        <input
          id="ip-lookup-input"
          type="text"
          required
          placeholder={t.placeholder}
          value={ip}
          onChange={(event) => setIp(event.target.value)}
        />
        <button type="submit" disabled={isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <p className="location">
            {state.data.city}, {state.data.region} — {state.data.country}
          </p>
          <p>
            {t.provider}: {state.data.isp}
          </p>
          <p>
            {t.timezone}: {state.data.timezoneId}
          </p>
          <p className="coords">
            {state.data.latitude.toFixed(4)}, {state.data.longitude.toFixed(4)}
          </p>
        </div>
      )}

      <p className="hint">
        {t.hint}
      </p>
    </section>
  );
}
