import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { extensionForMimeType } from '../../utils/canvasToBlob';
import { downloadBlob } from '../../utils/downloadBlob';
import { rotateFlipImage, type ImageRotation } from '../../utils/rotateFlipImage';
import './RotateFlipImageForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'result'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

export function RotateFlipImageForm() {
  const [file, setFile] = useState<File | null>(null);
  const [rotation, setRotation] = useState<ImageRotation>(90);
  const [flipHorizontal, setFlipHorizontal] = useState(false);
  const [flipVertical, setFlipVertical] = useState(false);
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) return;

    if (state.phase === 'result') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'loading' });

    try {
      const blob = await rotateFlipImage(file, rotation, flipHorizontal, flipVertical);
      setState({ phase: 'result', blob, previewUrl: URL.createObjectURL(blob) });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="rotate-flip-image-form">
      <h3>Girar/espelhar imagem</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="rotate-flip-image-file"
          srLabel="Imagem"
          accept="image/jpeg,image/png,image/webp"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />

        <label htmlFor="rotate-flip-rotation" className="sr-only">
          Ângulo de rotação
        </label>
        <select
          id="rotate-flip-rotation"
          value={rotation}
          onChange={(event) => setRotation(Number(event.target.value) as ImageRotation)}
        >
          <option value={0}>Sem rotação</option>
          <option value={90}>Girar 90° (sentido horário)</option>
          <option value={180}>Girar 180°</option>
          <option value={270}>Girar 90° (sentido anti-horário)</option>
        </select>

        <div className="flip-options">
          <label>
            <input type="checkbox" checked={flipHorizontal} onChange={(event) => setFlipHorizontal(event.target.checked)} />
            Espelhar horizontalmente
          </label>
          <label>
            <input type="checkbox" checked={flipVertical} onChange={(event) => setFlipVertical(event.target.checked)} />
            Espelhar verticalmente
          </label>
        </div>

        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? 'Processando…' : 'Aplicar'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <img src={state.previewUrl} alt="Imagem girada/espelhada" />
          <button type="button" onClick={() => downloadBlob(state.blob, `girada.${extensionForMimeType(state.blob.type)}`)}>
            Baixar imagem
          </button>
        </div>
      )}

      <p className="hint">Processado inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
