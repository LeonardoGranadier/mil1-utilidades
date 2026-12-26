import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { FileDropZone } from '../../components/FileDropZone';
import { ShareButton } from '../../components/ShareButton';
import {
  enqueueTranscription,
  getTranscriptionJobStatus,
  MAX_TRANSCRIPTION_FILE_BYTES,
  TRANSCRIPTION_TOO_LARGE_MESSAGE,
} from '../../services/audio';
import { translateServerMessage } from '../../services/serverMessages';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { downloadTextFile } from '../../utils/downloadText';
import './TranscribeAudioForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; text: string }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Áudio para texto (transcrição)',
    audioLanguage: 'Idioma (opcional)',
    placeholder: 'Idioma (ex.: pt, en) — opcional',
    submit: 'Transcrever',
    uploading: 'Enviando…',
    processing: 'Transcrevendo…',
    download: 'Baixar .txt',
    fileName: 'transcricao.txt',
    unknown: 'Erro desconhecido',
    hint: 'Áudios de até 60 minutos e 25 MB. São até 5 transcrições ou legendas por hora.',
    file: 'Arquivo de áudio',
  },
  en: {
    heading: 'Transcribe audio',
    audioLanguage: 'Language (optional)',
    placeholder: 'Language (e.g. pt, en), optional',
    submit: 'Transcribe',
    uploading: 'Uploading…',
    processing: 'Transcribing…',
    download: 'Download .txt',
    fileName: 'transcript.txt',
    unknown: 'Unknown error',
    hint: 'Audio up to 60 minutes and 25 MB. Up to 5 transcriptions or subtitles per hour.',
    file: 'Audio file',
  },
};

export function TranscribeAudioForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [audioLanguage, setAudioLanguage] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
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

    if (file.size > MAX_TRANSCRIPTION_FILE_BYTES) {
      setState({ phase: 'error', message: translateServerMessage(TRANSCRIPTION_TOO_LARGE_MESSAGE) });
      return;
    }

    setState({ phase: 'uploading' });
    setJobId(null);

    try {
      const { jobId: newJobId } = await enqueueTranscription(file, audioLanguage.trim() || undefined);
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : t.unknown,
      });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="transcribe-audio-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="transcribe-audio-file"
          srLabel={t.file}
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setState({ phase: 'idle' });
          }}
        />
        <label htmlFor="transcribe-audio-language" className="sr-only">
          {t.audioLanguage}
        </label>
        <input
          id="transcribe-audio-language"
          type="text"
          placeholder={t.placeholder}
          value={audioLanguage}
          onChange={(event) => setAudioLanguage(event.target.value)}
        />
        <button type="submit" disabled={!file || isBusy}>
          {state.phase === 'uploading' && t.uploading}
          {state.phase === 'processing' && t.processing}
          {!isBusy && t.submit}
        </button>
      </form>

      <p className="hint">{t.hint}</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <textarea readOnly value={state.text} rows={6} />
          <div className="actions">
            <ShareButton key={state.text} text={state.text} />
            <button type="button" onClick={() => downloadTextFile(state.text, t.fileName)}>
              {t.download}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
