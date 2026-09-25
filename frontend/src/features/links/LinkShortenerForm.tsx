import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { buildShortUrl, createShortLink } from '../../services/links';
import type { ShortLink } from '../../types/link';
import './LinkShortenerForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; link: ShortLink }
  | { phase: 'error'; message: string };

export function LinkShortenerForm() {
  const [url, setUrl] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });

    try {
      const link = await createShortLink(url);
      setState({ phase: 'success', link });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  return (
    <section className="link-shortener">
      <h3>Encurtador de links</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="link-url" className="sr-only">
          URL para encurtar
        </label>
        <input
          id="link-url"
          type="url"
          required
          placeholder="https://exemplo.com/pagina-com-url-longa"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
        <button type="submit" disabled={state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Encurtando…' : 'Encurtar'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <a href={buildShortUrl(state.link.code)} target="_blank" rel="noreferrer">
            {buildShortUrl(state.link.code)}
          </a>
          <ShareButton key={state.link.code} text={buildShortUrl(state.link.code)} title="Link encurtado" />
        </div>
      )}
    </section>
  );
}
