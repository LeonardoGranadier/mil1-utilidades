import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { extensionForMimeType } from '../../utils/canvasToBlob';
import { convertCompressImage, type ImageOutputFormat } from '../../utils/convertCompressImage';
import { downloadBlob } from '../../utils/downloadBlob';
import './ConvertCompressImageForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'result'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

// Texto de dentro do formulário (ADR-069, rodada da categoria Imagens) —
// mesmo padrão do piloto de Links (ADR-068): dicionário co-locado. Mensagens
// de erro lançadas pelos utils de imagem (ex.: "Não foi possível processar
// essa imagem.") continuam em PT — ver ADR-069, "Fora de escopo".
const TEXT = {
  pt: {
    heading: 'Converter/comprimir imagem',
    fileLabel: 'Imagem',
    formatLabel: 'Formato de saída',
    pngLossless: 'PNG (sem perda)',
    quality: 'Qualidade',
    submitting: 'Processando…',
    submit: 'Converter',
    previewAlt: 'Imagem convertida',
    smaller: '% menor que o original',
    larger: '% maior que o original',
    download: 'Baixar imagem',
    fileName: 'convertida',
    hint: 'Processado inteiro no seu navegador — nada é enviado para nossos servidores.',
    unknownError: 'Erro desconhecido',
  },
  en: {
    heading: 'Convert/compress image',
    fileLabel: 'Image',
    formatLabel: 'Output format',
    pngLossless: 'PNG (lossless)',
    quality: 'Quality',
    submitting: 'Processing…',
    submit: 'Convert',
    previewAlt: 'Converted image',
    smaller: '% smaller than the original',
    larger: '% larger than the original',
    download: 'Download image',
    fileName: 'converted',
    hint: 'Processed entirely in your browser — nothing is sent to our servers.',
    unknownError: 'Unknown error',
  },
};

export function ConvertCompressImageForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<ImageOutputFormat>('image/jpeg');
  const [quality, setQuality] = useState(80);
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) return;

    if (state.phase === 'result') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'loading' });

    try {
      const blob = await convertCompressImage(file, format, quality / 100);
      setState({ phase: 'result', blob, previewUrl: URL.createObjectURL(blob) });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'loading';
  const showQuality = format !== 'image/png';
  const reduction =
    state.phase === 'result' && file ? Math.round((1 - state.blob.size / file.size) * 100) : null;

  return (
    <section className="convert-compress-image-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="convert-compress-image-file"
          srLabel={t.fileLabel}
          accept="image/jpeg,image/png,image/webp"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />

        <label htmlFor="convert-compress-format" className="sr-only">
          {t.formatLabel}
        </label>
        <select id="convert-compress-format" value={format} onChange={(event) => setFormat(event.target.value as ImageOutputFormat)}>
          <option value="image/jpeg">JPEG</option>
          <option value="image/png">{t.pngLossless}</option>
          <option value="image/webp">WebP</option>
        </select>

        {showQuality && (
          <label className="quality-field">
            {t.quality}: {quality}%
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={quality}
              onChange={(event) => setQuality(Number(event.target.value))}
            />
          </label>
        )}

        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <img src={state.previewUrl} alt={t.previewAlt} />
          {reduction !== null && (
            <p className="reduction">
              {reduction >= 0 ? `${reduction}${t.smaller}` : `${Math.abs(reduction)}${t.larger}`}
            </p>
          )}
          <button
            type="button"
            onClick={() => downloadBlob(state.blob, `${t.fileName}.${extensionForMimeType(state.blob.type)}`)}
          >
            {t.download}
          </button>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
