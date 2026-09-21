import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { enqueueTranscription, getTranscriptionJobStatus } from '../../services/audio';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { downloadTextFile } from '../../utils/downloadText';
import './TranscribeAudioForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; text: string }
  | { phase: 'error'; message: string };

export function TranscribeAudioForm() {
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [copied, setCopied] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);

  // Fila assíncrona (BullMQ, ADR-019/ADR-020): o POST só devolve um jobId —
  // o resultado é buscado consultando o status até "completed"/"failed".
  useJobStatusPolling(
    jobId,
    getTranscriptionJobStatus,
    (result) => setState({ phase: 'success', text: result.text ?? '' }),
    (message) => setState({ phase: 'error', message }),
  );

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
      <h3>Áudio para texto (transcrição)</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="transcribe-audio-file"
          srLabel="Arquivo de áudio"
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac"
          disabled={isBusy}
          selectedLabel={file?.name}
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
