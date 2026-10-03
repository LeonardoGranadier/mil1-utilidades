import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { extensionForMimeType } from '../../utils/canvasToBlob';
import { cropImage } from '../../utils/cropImage';
import { downloadBlob } from '../../utils/downloadBlob';
import { loadImageFile } from '../../utils/loadImageFile';
import './CropImageForm.css';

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
    heading: 'Cortar imagem',
    fileLabel: 'Imagem',
    originalSize: 'Tamanho original',
    x: 'Posição X',
    y: 'Posição Y',
    width: 'Largura',
    height: 'Altura',
    submitting: 'Cortando…',
    submit: 'Cortar',
    previewAlt: 'Imagem cortada',
    download: 'Baixar imagem',
    fileName: 'cortada',
    hint: 'X e Y marcam o canto superior esquerdo da área a cortar. Processado inteiro no seu navegador.',
    unknownError: 'Erro desconhecido',
  },
  en: {
    heading: 'Crop image',
    fileLabel: 'Image',
    originalSize: 'Original size',
    x: 'X position',
    y: 'Y position',
    width: 'Width',
    height: 'Height',
    submitting: 'Cropping…',
    submit: 'Crop',
    previewAlt: 'Cropped image',
    download: 'Download image',
    fileName: 'cropped',
    hint: 'X and Y mark the top-left corner of the area to crop. Processed entirely in your browser.',
    unknownError: 'Unknown error',
  },
};

export function CropImageForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [original, setOriginal] = useState<{ width: number; height: number } | null>(null);
  const [x, setX] = useState('0');
  const [y, setY] = useState('0');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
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
      setX('0');
      setY('0');
      setWidth(String(img.naturalWidth));
      setHeight(String(img.naturalHeight));
    } catch {
      setOriginal(null);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const xNumber = Number(x);
    const yNumber = Number(y);
    const widthNumber = Number(width);
    const heightNumber = Number(height);
    if (!file || !widthNumber || !heightNumber) return;

    if (state.phase === 'result') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'loading' });

    try {
      const blob = await cropImage(file, xNumber, yNumber, widthNumber, heightNumber);
      setState({ phase: 'result', blob, previewUrl: URL.createObjectURL(blob) });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="crop-image-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="crop-image-file"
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

        <div className="crop-fields">
          <div>
            <label htmlFor="crop-x">{t.x}</label>
            <input id="crop-x" type="text" inputMode="numeric" value={x} onChange={(event) => setX(event.target.value)} />
          </div>
          <div>
            <label htmlFor="crop-y">{t.y}</label>
            <input id="crop-y" type="text" inputMode="numeric" value={y} onChange={(event) => setY(event.target.value)} />
          </div>
          <div>
            <label htmlFor="crop-width">{t.width}</label>
            <input
              id="crop-width"
              type="text"
              inputMode="numeric"
              value={width}
              onChange={(event) => setWidth(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="crop-height">{t.height}</label>
            <input
              id="crop-height"
              type="text"
              inputMode="numeric"
              value={height}
              onChange={(event) => setHeight(event.target.value)}
            />
          </div>
        </div>

        <button type="submit" disabled={!file || !width || !height || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <img src={state.previewUrl} alt={t.previewAlt} />
          <button type="button" onClick={() => downloadBlob(state.blob, `${t.fileName}.${extensionForMimeType(state.blob.type)}`)}>
            {t.download}
          </button>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
