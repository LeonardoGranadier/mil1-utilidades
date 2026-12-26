import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { FileDropZone } from '../../components/FileDropZone';
import { enqueueAudioConvert, getAudioConvertJobStatus, getAudioConvertResult, type AudioTargetFormat } from '../../services/audio';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { downloadBlob } from '../../utils/downloadBlob';
import './ConvertAudioForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; previewUrl: string; format: AudioTargetFormat }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Converter áudio',
    format: 'Formato de destino',
    submit: 'Converter',
    submitting: 'Convertendo…',
    download: 'Baixar',
    fileName: 'convertido',
    hint: 'Entrada: MP3, WAV, OGG ou FLAC.',
    unknown: 'Erro desconhecido',
    file: 'Arquivo de áudio',
  },
  en: {
    heading: 'Convert audio',
    format: 'Output format',
    submit: 'Convert',
    submitting: 'Converting…',
    download: 'Download',
    fileName: 'converted',
    hint: 'Input: MP3, WAV, OGG or FLAC.',
    unknown: 'Unknown error',
    file: 'Audio file',
  },
};

export function ConvertAudioForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<AudioTargetFormat>('mp3');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);
  // Formato do pedido em andamento: o campo pode mudar antes de terminar.
  const [requestedFormat, setRequestedFormat] = useState<AudioTargetFormat>(format);

  // Fila assíncrona (BullMQ, ADR-020): o POST só devolve um jobId; o
  // resultado (arquivo) é buscado num segundo passo, depois do status
  // virar "completed" — mesmo padrão de TranscribeAudioForm (ADR-019),
  // que só precisa desse segundo passo porque o resultado dela é texto.
  useJobStatusPolling(
    jobId,
    getAudioConvertJobStatus,
    async () => {
      try {
        const blob = await getAudioConvertResult(jobId!);
        setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob), format: requestedFormat });
      } catch (error) {
        setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknown });
      }
    },
    (message) => setState({ phase: 'error', message }),
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      return;
    }

    if (state.phase === 'success') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'uploading' });
    setJobId(null);
    setRequestedFormat(format);

    try {
      const { jobId: newJobId } = await enqueueAudioConvert(file, format);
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
    <section className="convert-audio-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="convert-audio-file"
          srLabel={t.file}
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            if (state.phase === 'success') URL.revokeObjectURL(state.previewUrl);
            setState({ phase: 'idle' });
          }}
        />
        <label htmlFor="convert-audio-format" className="sr-only">
          {t.format}
        </label>
        <select id="convert-audio-format" value={format} onChange={(event) => setFormat(event.target.value as AudioTargetFormat)}>
          <option value="mp3">MP3</option>
          <option value="wav">WAV</option>
          <option value="ogg">OGG</option>
        </select>
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      <p className="hint">{t.hint}</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <audio controls src={state.previewUrl} />
          <button type="button" onClick={() => downloadBlob(state.blob, `${t.fileName}.${state.format}`)}>
            {t.download} .{state.format}
          </button>
        </div>
      )}
    </section>
  );
}
