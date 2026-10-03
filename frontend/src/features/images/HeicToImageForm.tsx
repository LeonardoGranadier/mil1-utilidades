import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { enqueueHeicToImage, getHeicToImageJobStatus, getHeicToImageResult, type HeicTargetFormat } from '../../services/images';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { downloadBlob } from '../../utils/downloadBlob';
import './HeicToImageForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

// Texto de dentro do formulário (ADR-069, rodada da categoria Imagens) —
// mesmo padrão do piloto de Links (ADR-068): dicionário co-locado. Mensagens
// de erro lançadas pelos utils de imagem (ex.: "Não foi possível processar
// essa imagem.") continuam em PT — ver ADR-069, "Fora de escopo".
const TEXT = {
  pt: {
    heading: 'HEIC para JPEG/PNG',
    fileLabel: 'Imagem HEIC',
    formatLabel: 'Formato de saída',
    toJpeg: 'Converter para JPEG',
    toPng: 'Converter para PNG',
    submitting: 'Convertendo…',
    submit: 'Converter',
    hint: 'Fotos tiradas em iPhones costumam vir no formato HEIC.',
    previewAlt: 'Imagem convertida',
    download: 'Baixar',
    fileName: 'convertido',
    unknownError: 'Erro desconhecido',
  },
  en: {
    heading: 'HEIC to JPEG/PNG',
    fileLabel: 'HEIC image',
    formatLabel: 'Output format',
    toJpeg: 'Convert to JPEG',
    toPng: 'Convert to PNG',
    submitting: 'Converting…',
    submit: 'Convert',
    hint: 'Photos taken on iPhones usually come in HEIC format.',
    previewAlt: 'Converted image',
    download: 'Download',
    fileName: 'converted',
    unknownError: 'Unknown error',
  },
};

export function HeicToImageForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<HeicTargetFormat>('jpeg');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  // Fila assíncrona (BullMQ, ADR-020/ADR-027) — decodificar HEIC é pesado o
  // bastante (0,4-4s por imagem, medido) pra não ficar num endpoint síncrono.
  useJobStatusPolling(
    jobId,
    getHeicToImageJobStatus,
    async () => {
      try {
        const blob = await getHeicToImageResult(jobId!);
        setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob) });
      } catch (error) {
        setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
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
      const { jobId: newJobId } = await enqueueHeicToImage(file, format);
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
  const extension = format === 'jpeg' ? 'jpg' : 'png';

  return (
    <section className="heic-to-image-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="heic-to-image-file"
          srLabel={t.fileLabel}
          accept="image/heic"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="heic-to-image-format" className="sr-only">
          {t.formatLabel}
        </label>
        <select
          id="heic-to-image-format"
          value={format}
          onChange={(event) => setFormat(event.target.value as HeicTargetFormat)}
        >
          <option value="jpeg">{t.toJpeg}</option>
          <option value="png">{t.toPng}</option>
        </select>
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      <p className="hint">{t.hint}</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <img src={state.previewUrl} alt={t.previewAlt} />
          <button type="button" onClick={() => downloadBlob(state.blob, `${t.fileName}.${extension}`)}>
            {t.download} {format === 'jpeg' ? 'JPEG' : 'PNG'}
          </button>
        </div>
      )}
    </section>
  );
}
