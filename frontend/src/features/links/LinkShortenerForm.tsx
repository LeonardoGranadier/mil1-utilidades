import { useState } from 'react';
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
  const [copied, setCopied] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });
    setCopied(false);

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

  async function handleCopy(shortUrl: string) {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
    } catch {
      // Clipboard pode ser bloqueado pelo navegador; falha silenciosa é aceitável aqui.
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
          <button type="button" onClick={() => handleCopy(buildShortUrl(state.link.code))}>
            {copied ? 'Copiado!' : 'Copiar'}
          </button>
        </div>
      )}
    </section>
  );
}
