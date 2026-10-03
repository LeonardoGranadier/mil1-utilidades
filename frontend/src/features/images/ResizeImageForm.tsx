import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { extensionForMimeType } from '../../utils/canvasToBlob';
import { downloadBlob } from '../../utils/downloadBlob';
import { loadImageFile } from '../../utils/loadImageFile';
import { resizeImage } from '../../utils/resizeImage';
import './ResizeImageForm.css';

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
    heading: 'Redimensionar imagem',
    fileLabel: 'Imagem',
    originalSize: 'Tamanho original',
    widthLabel: 'Largura (px)',
    heightLabel: 'Altura (px)',
    widthPlaceholder: 'Largura',
    heightPlaceholder: 'Altura',
    keepRatio: 'Manter proporção',
    submitting: 'Redimensionando…',
    submit: 'Redimensionar',
    previewAlt: 'Imagem redimensionada',
    download: 'Baixar imagem',
    fileName: 'redimensionada',
    hint: 'Processado inteiro no seu navegador — nada é enviado para nossos servidores.',
    unknownError: 'Erro desconhecido',
  },
  en: {
    heading: 'Resize image',
    fileLabel: 'Image',
    originalSize: 'Original size',
    widthLabel: 'Width (px)',
    heightLabel: 'Height (px)',
    widthPlaceholder: 'Width',
    heightPlaceholder: 'Height',
    keepRatio: 'Keep aspect ratio',
    submitting: 'Resizing…',
    submit: 'Resize',
    previewAlt: 'Resized image',
    download: 'Download image',
    fileName: 'resized',
    hint: 'Processed entirely in your browser — nothing is sent to our servers.',
    unknownError: 'Unknown error',
  },
};

export function ResizeImageForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [original, setOriginal] = useState<{ width: number; height: number } | null>(null);
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [keepRatio, setKeepRatio] = useState(true);
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    setFile(selected);
    setState({ phase: 'idle' });
    if (!selected) {
      setOriginal(null);
      return;
    }
    try {
      const img = await loadImageFile(selected);
      setOriginal({ width: img.naturalWidth, height: img.naturalHeight });
      setWidth(String(img.naturalWidth));
      setHeight(String(img.naturalHeight));
    } catch {
      setOriginal(null);
    }
  }

  function handleWidthChange(value: string) {
    setWidth(value);
    if (keepRatio && original && Number(value) > 0) {
      setHeight(String(Math.round((Number(value) * original.height) / original.width)));
    }
  }

  function handleHeightChange(value: string) {
    setHeight(value);
    if (keepRatio && original && Number(value) > 0) {
      setWidth(String(Math.round((Number(value) * original.width) / original.height)));
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const targetWidth = Number(width);
    const targetHeight = Number(height);
    if (!file || !targetWidth || !targetHeight || targetWidth < 1 || targetHeight < 1) {
      return;
    }

    if (state.phase === 'result') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'loading' });

    try {
      const blob = await resizeImage(file, targetWidth, targetHeight);
      setState({ phase: 'result', blob, previewUrl: URL.createObjectURL(blob) });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="resize-image-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="resize-image-file"
          srLabel={t.fileLabel}
          accept="image/jpeg,image/png,image/webp"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={handleFileChange}
        />

        {original && (
          <p className="original-size">
            {t.originalSize}: {original.width} × {original.height}px
          </p>
        )}

        <div className="dimensions">
          <div>
            <label htmlFor="resize-width" className="sr-only">
              {t.widthLabel}
            </label>
            <input
              id="resize-width"
              type="text"
              inputMode="numeric"
              placeholder={t.widthPlaceholder}
              value={width}
              onChange={(event) => handleWidthChange(event.target.value)}
            />
          </div>
          <span className="dimensions-x">×</span>
          <div>
            <label htmlFor="resize-height" className="sr-only">
              {t.heightLabel}
            </label>
            <input
              id="resize-height"
              type="text"
              inputMode="numeric"
              placeholder={t.heightPlaceholder}
              value={height}
              onChange={(event) => handleHeightChange(event.target.value)}
            />
          </div>
        </div>

        <label className="keep-ratio">
          <input type="checkbox" checked={keepRatio} onChange={(event) => setKeepRatio(event.target.checked)} />
          {t.keepRatio}
        </label>

        <button type="submit" disabled={!file || !width || !height || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <img src={state.previewUrl} alt={t.previewAlt} />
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
