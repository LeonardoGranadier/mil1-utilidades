import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { useLanguage } from '../../context/useLanguage';
import { buildShortUrl, createShortLink } from '../../services/links';
import { normalizeUrlInput } from '../../utils/normalizeUrlInput';
import type { ShortLink } from '../../types/link';
import './LinkShortenerForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; link: ShortLink }
  | { phase: 'error'; message: string };

// Texto de dentro do formulário (ADR-068, primeira ferramenta traduzida —
// "Links" como piloto por ser a categoria com só 1 ferramenta) — co-locado
// no próprio arquivo, não num dicionário central: cada ferramenta tem seu
// próprio vocabulário, sem nada real pra compartilhar entre elas. Mensagem
// de erro do backend (`error.message`, quando a API rejeita a URL) NÃO
// está aqui — o backend não tem i18n, essa mensagem continua em PT mesmo
// com o site em EN (ver ADR-068, "Fora de escopo"); só o fallback genérico
// ("Erro desconhecido") quando o erro nem é um `Error` de verdade.
const TEXT = {
  pt: {
    heading: 'Encurtador de links',
    urlLabel: 'URL para encurtar',
    placeholder: 'https://exemplo.com/pagina-com-url-longa',
    submitting: 'Encurtando…',
    submit: 'Encurtar',
    unknownError: 'Erro desconhecido',
    shareTitle: 'Link encurtado',
  },
  en: {
    heading: 'Link shortener',
    urlLabel: 'URL to shorten',
    placeholder: 'https://example.com/a-very-long-page-url',
    submitting: 'Shortening…',
    submit: 'Shorten',
    unknownError: 'Unknown error',
    shareTitle: 'Shortened link',
  },
};

export function LinkShortenerForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [url, setUrl] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });

    try {
      const link = await createShortLink(normalizeUrlInput(url));
      setState({ phase: 'success', link });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : t.unknownError,
      });
    }
  }

  return (
    <section className="link-shortener">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="link-url" className="sr-only">
          {t.urlLabel}
        </label>
        <input
          id="link-url"
          type="text"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="off"
          spellCheck={false}
          required
          placeholder={t.placeholder}
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
        <button type="submit" disabled={state.phase === 'loading'}>
          {state.phase === 'loading' ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <a href={buildShortUrl(state.link.code)} target="_blank" rel="noreferrer">
            {buildShortUrl(state.link.code)}
          </a>
          <ShareButton key={state.link.code} text={buildShortUrl(state.link.code)} title={t.shareTitle} />
        </div>
      )}
    </section>
  );
}
