import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { ShareButton } from '../../components/ShareButton';
import { enqueueOcr, getOcrJobStatus } from '../../services/images';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { downloadTextFile } from '../../utils/downloadText';
import './OcrForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; text: string }
  | { phase: 'error'; message: string };

export function OcrForm() {
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  // Fila assíncrona (BullMQ, ADR-020) — resultado é texto, já vem embutido
  // na resposta de status (mesmo padrão de TranscribeAudioForm, ADR-019).
  useJobStatusPolling(
    jobId,
    getOcrJobStatus,
    (result) => setState({ phase: 'success', text: result.text ?? '' }),
    (message) => setState({ phase: 'error', message }),
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      return;
    }

    setState({ phase: 'uploading' });
    setJobId(null);

    try {
      const { jobId: newJobId } = await enqueueOcr(file);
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
    <section className="ocr-form">
      <h3>Imagem para texto (OCR)</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="ocr-file"
          srLabel="Imagem"
          accept="image/jpeg,image/png,image/webp"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? 'Extraindo…' : 'Extrair texto'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <textarea readOnly value={state.text} rows={6} />
          <div className="actions">
            <ShareButton key={state.text} text={state.text} />
            <button type="button" onClick={() => downloadTextFile(state.text, 'texto-extraido.txt')}>
              Baixar .txt
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
