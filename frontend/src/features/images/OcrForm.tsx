import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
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

// Texto de dentro do formulário (ADR-069, rodada da categoria Imagens) —
// mesmo padrão do piloto de Links (ADR-068): dicionário co-locado. Mensagens
// de erro lançadas pelos utils de imagem (ex.: "Não foi possível processar
// essa imagem.") continuam em PT — ver ADR-069, "Fora de escopo".
const TEXT = {
  pt: {
    heading: 'Imagem para texto (OCR)',
    fileLabel: 'Imagem',
    submitting: 'Extraindo…',
    submit: 'Extrair texto',
    download: 'Baixar .txt',
    fileName: 'texto-extraido.txt',
    unknownError: 'Erro desconhecido',
  },
  en: {
    heading: 'Image to text (OCR)',
    fileLabel: 'Image',
    submitting: 'Extracting…',
    submit: 'Extract text',
    download: 'Download .txt',
    fileName: 'extracted-text.txt',
    unknownError: 'Unknown error',
  },
};

export function OcrForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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
        message: error instanceof Error ? error.message : t.unknownError,
      });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="ocr-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="ocr-file"
          srLabel={t.fileLabel}
          accept="image/jpeg,image/png,image/webp"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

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
