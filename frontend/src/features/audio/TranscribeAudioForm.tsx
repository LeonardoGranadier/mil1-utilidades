import { useEffect, useState } from 'react';
import { enqueueTranscription, getTranscriptionJobStatus } from '../../services/audio';
import { downloadTextFile } from '../../utils/downloadText';
import './TranscribeAudioForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; text: string }
  | { phase: 'error'; message: string };

const POLL_INTERVAL_MS = 1500;

export function TranscribeAudioForm() {
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [copied, setCopied] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);

  // Fila assíncrona (BullMQ, ADR-019): o POST só devolve um jobId — o
  // resultado é buscado consultando o status até "completed"/"failed".
  useEffect(() => {
    if (!jobId) {
      return;
    }

    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout>;

    async function poll() {
      try {
        const result = await getTranscriptionJobStatus(jobId!);
        if (cancelled) {
          return;
        }

        if (result.status === 'completed') {
          setState({ phase: 'success', text: result.text ?? '' });
          return;
        }
        if (result.status === 'failed') {
          setState({ phase: 'error', message: result.message ?? 'Não foi possível transcrever este áudio.' });
          return;
        }

        timeoutId = setTimeout(poll, POLL_INTERVAL_MS);
      } catch (error) {
        if (!cancelled) {
          setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
        }
      }
    }

    poll();

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [jobId]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      return;
    }

    setState({ phase: 'uploading' });
    setCopied(false);
    setJobId(null);

    try {
      const { jobId: newJobId } = await enqueueTranscription(file, language.trim() || undefined);
      setJobId(newJobId);
      setState({ phase: 'processing' });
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

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="transcribe-audio-form">
      <h2>Áudio para texto (transcrição)</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="transcribe-audio-file" className="sr-only">
          Arquivo de áudio
        </label>
        <input
          id="transcribe-audio-file"
          type="file"
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="transcribe-audio-language" className="sr-only">
          Idioma (opcional)
        </label>
        <input
          id="transcribe-audio-language"
          type="text"
          placeholder="Idioma (ex.: pt, en) — opcional"
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
        />
        <button type="submit" disabled={!file || isBusy}>
          {state.phase === 'uploading' && 'Enviando…'}
          {state.phase === 'processing' && 'Transcrevendo…'}
          {!isBusy && 'Transcrever'}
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
