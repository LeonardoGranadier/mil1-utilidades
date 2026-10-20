import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import {
  enqueueSubtitle,
  getSubtitleJobStatus,
  MAX_TRANSCRIPTION_FILE_BYTES,
  TRANSCRIPTION_TOO_LARGE_MESSAGE,
} from '../../services/audio';
import { downloadTextFile } from '../../utils/downloadText';
import './SubtitleForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; text: string }
  | { phase: 'error'; message: string };

export function SubtitleForm() {
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  useJobStatusPolling(
    jobId,
    getSubtitleJobStatus,
    (result) => setState({ phase: 'success', text: result.text ?? '' }),
    (message) => setState({ phase: 'error', message }),
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) return;

    if (file.size > MAX_TRANSCRIPTION_FILE_BYTES) {
      setState({ phase: 'error', message: TRANSCRIPTION_TOO_LARGE_MESSAGE });
      return;
    }

    setState({ phase: 'uploading' });
    setJobId(null);

    try {
      const { jobId: newJobId } = await enqueueSubtitle(file, language.trim() || undefined);
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="subtitle-form">
      <h3>Gerar legenda (.srt)</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="subtitle-file"
          srLabel="Arquivo de áudio"
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="subtitle-language" className="sr-only">
          Idioma (opcional)
        </label>
        <input
          id="subtitle-language"
          type="text"
          placeholder="Idioma (ex.: pt, en) — opcional"
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
        />
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? 'Gerando…' : 'Gerar legenda'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <textarea readOnly value={state.text} rows={8} />
          <button type="button" onClick={() => downloadTextFile(state.text, 'legenda.srt')}>
            Baixar .srt
          </button>
        </div>
      )}
    </section>
  );
}
