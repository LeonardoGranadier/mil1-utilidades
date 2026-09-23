import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { extensionForMimeType } from '../../utils/canvasToBlob';
import { downloadBlob } from '../../utils/downloadBlob';
import { watermarkImage } from '../../utils/watermarkImage';
import './ImageWatermarkForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'result'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

export function ImageWatermarkForm() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || !text.trim()) return;

    if (state.phase === 'result') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'loading' });

    try {
      const blob = await watermarkImage(file, text.trim());
      setState({ phase: 'result', blob, previewUrl: URL.createObjectURL(blob) });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="image-watermark-form">
      <h3>Marca d'água em imagem</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="image-watermark-file"
          srLabel="Imagem"
          accept="image/jpeg,image/png,image/webp"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />

        <label htmlFor="image-watermark-text" className="sr-only">
          Texto da marca d'água
        </label>
        <input
          id="image-watermark-text"
          type="text"
          required
          placeholder="ex.: RASCUNHO"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />

        <button type="submit" disabled={!file || !text.trim() || isBusy}>
          {isBusy ? 'Aplicando…' : 'Aplicar marca d’água'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <img src={state.previewUrl} alt="Imagem com marca d'água" />
          <button
            type="button"
            onClick={() => downloadBlob(state.blob, `marca-dagua.${extensionForMimeType(state.blob.type)}`)}
          >
            Baixar imagem
          </button>
        </div>
      )}

      <p className="hint">Processado inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
