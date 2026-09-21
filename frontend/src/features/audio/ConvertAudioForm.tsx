import { useState } from 'react';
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

export function ConvertAudioForm() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<AudioTargetFormat>('mp3');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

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
        setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob), format });
      } catch (error) {
        setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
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

    try {
      const { jobId: newJobId } = await enqueueAudioConvert(file, format);
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="convert-audio-form">
      <h3>Converter áudio</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="convert-audio-file"
          srLabel="Arquivo de áudio"
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="convert-audio-format" className="sr-only">
          Formato de destino
        </label>
        <select id="convert-audio-format" value={format} onChange={(event) => setFormat(event.target.value as AudioTargetFormat)}>
          <option value="mp3">MP3</option>
          <option value="wav">WAV</option>
          <option value="ogg">OGG</option>
        </select>
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? 'Convertendo…' : 'Converter'}
        </button>
      </form>

      <p className="hint">Entrada: MP3, WAV, OGG ou FLAC.</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <audio controls src={state.previewUrl} />
          <button type="button" onClick={() => downloadBlob(state.blob, `convertido.${state.format}`)}>
            Baixar .{state.format}
          </button>
        </div>
      )}
    </section>
  );
}
