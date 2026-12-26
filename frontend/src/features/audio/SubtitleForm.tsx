import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { FileDropZone } from '../../components/FileDropZone';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import {
  enqueueSubtitle,
  getSubtitleJobStatus,
  MAX_TRANSCRIPTION_FILE_BYTES,
  TRANSCRIPTION_TOO_LARGE_MESSAGE,
} from '../../services/audio';
import { translateServerMessage } from '../../services/serverMessages';
import { downloadTextFile } from '../../utils/downloadText';
import './SubtitleForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; text: string }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Gerar legenda (.srt)',
    audioLanguage: 'Idioma (opcional)',
    placeholder: 'Idioma (ex.: pt, en) — opcional',
    submit: 'Gerar legenda',
    submitting: 'Gerando…',
    download: 'Baixar .srt',
    fileName: 'legenda.srt',
    unknown: 'Erro desconhecido',
    hint: 'Áudios de até 60 minutos e 25 MB. São até 5 transcrições ou legendas por hora.',
    file: 'Arquivo de áudio',
  },
  en: {
    heading: 'Generate subtitles (.srt)',
    audioLanguage: 'Language (optional)',
    placeholder: 'Language (e.g. pt, en), optional',
    submit: 'Generate subtitles',
    submitting: 'Generating…',
    download: 'Download .srt',
    fileName: 'subtitles.srt',
    unknown: 'Unknown error',
    hint: 'Audio up to 60 minutes and 25 MB. Up to 5 transcriptions or subtitles per hour.',
    file: 'Audio file',
  },
};

export function SubtitleForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [audioLanguage, setAudioLanguage] = useState('');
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
      setState({ phase: 'error', message: translateServerMessage(TRANSCRIPTION_TOO_LARGE_MESSAGE) });
      return;
    }

    setState({ phase: 'uploading' });
    setJobId(null);

    try {
      const { jobId: newJobId } = await enqueueSubtitle(file, audioLanguage.trim() || undefined);
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknown });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="subtitle-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="subtitle-file"
          srLabel={t.file}
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setState({ phase: 'idle' });
          }}
        />
        <label htmlFor="subtitle-language" className="sr-only">
          {t.audioLanguage}
        </label>
        <input
          id="subtitle-language"
          type="text"
          placeholder={t.placeholder}
          value={audioLanguage}
          onChange={(event) => setAudioLanguage(event.target.value)}
        />
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      <p className="hint">{t.hint}</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <textarea readOnly value={state.text} rows={8} />
          <button type="button" onClick={() => downloadTextFile(state.text, t.fileName)}>
            {t.download}
          </button>
        </div>
      )}
    </section>
  );
}
