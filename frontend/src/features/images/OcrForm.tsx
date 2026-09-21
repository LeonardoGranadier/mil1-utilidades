import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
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
  const [copied, setCopied] = useState(false);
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
    setCopied(false);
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
            <button type="button" onClick={() => handleCopy(state.text)}>
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
            <button type="button" onClick={() => downloadTextFile(state.text, 'texto-extraido.txt')}>
              Baixar .txt
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
