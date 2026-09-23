import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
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

export function CropImageForm() {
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
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="crop-image-form">
      <h3>Cortar imagem</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="crop-image-file"
          srLabel="Imagem"
          accept="image/jpeg,image/png,image/webp"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={handleFileChange}
        />

        {original && (
          <p className="original-size">
            Tamanho original: {original.width} × {original.height}px
          </p>
        )}

        <div className="crop-fields">
          <div>
            <label htmlFor="crop-x">Posição X</label>
            <input id="crop-x" type="text" inputMode="numeric" value={x} onChange={(event) => setX(event.target.value)} />
          </div>
          <div>
            <label htmlFor="crop-y">Posição Y</label>
            <input id="crop-y" type="text" inputMode="numeric" value={y} onChange={(event) => setY(event.target.value)} />
          </div>
          <div>
            <label htmlFor="crop-width">Largura</label>
            <input
              id="crop-width"
              type="text"
              inputMode="numeric"
              value={width}
              onChange={(event) => setWidth(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="crop-height">Altura</label>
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
          {isBusy ? 'Cortando…' : 'Cortar'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <img src={state.previewUrl} alt="Imagem cortada" />
          <button type="button" onClick={() => downloadBlob(state.blob, `cortada.${extensionForMimeType(state.blob.type)}`)}>
            Baixar imagem
          </button>
        </div>
      )}

      <p className="hint">
        X e Y marcam o canto superior esquerdo da área a cortar. Processado inteiro no seu navegador.
      </p>
    </section>
  );
}
