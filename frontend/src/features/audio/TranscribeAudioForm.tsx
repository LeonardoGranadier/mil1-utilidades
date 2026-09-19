import { useState } from 'react';
import { transcribeAudio } from '../../services/audio';
import { downloadTextFile } from '../../utils/downloadText';
import './TranscribeAudioForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; text: string }
  | { phase: 'error'; message: string };

export function TranscribeAudioForm() {
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [copied, setCopied] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      return;
    }

    setState({ phase: 'loading' });
    setCopied(false);

    try {
      const result = await transcribeAudio(file, language.trim() || undefined);
      setState({ phase: 'success', text: result.text });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  async function handleCopy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard pode ser bloqueado pelo navegador; falha silenciosa é aceitável aqui.
    }
  }

  return (
    <section className="transcribe-audio-form">
      <h2>Áudio para texto (transcrição)</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="file"
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <input
          type="text"
          placeholder="Idioma (ex.: pt, en) — opcional"
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
        />
        <button type="submit" disabled={!file || state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Transcrevendo…' : 'Transcrever'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <textarea readOnly value={state.text} rows={6} />
          <div className="actions">
            <button type="button" onClick={() => handleCopy(state.text)}>
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
            <button type="button" onClick={() => downloadTextFile(state.text, 'transcricao.txt')}>
              Baixar .txt
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
