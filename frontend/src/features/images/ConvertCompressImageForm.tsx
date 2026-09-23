import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { extensionForMimeType } from '../../utils/canvasToBlob';
import { convertCompressImage, type ImageOutputFormat } from '../../utils/convertCompressImage';
import { downloadBlob } from '../../utils/downloadBlob';
import './ConvertCompressImageForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'result'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

export function ConvertCompressImageForm() {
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
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'loading';
  const showQuality = format !== 'image/png';
  const reduction =
    state.phase === 'result' && file ? Math.round((1 - state.blob.size / file.size) * 100) : null;

  return (
    <section className="convert-compress-image-form">
      <h3>Converter/comprimir imagem</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="convert-compress-image-file"
          srLabel="Imagem"
          accept="image/jpeg,image/png,image/webp"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />

        <label htmlFor="convert-compress-format" className="sr-only">
          Formato de saída
        </label>
        <select id="convert-compress-format" value={format} onChange={(event) => setFormat(event.target.value as ImageOutputFormat)}>
          <option value="image/jpeg">JPEG</option>
          <option value="image/png">PNG (sem perda)</option>
          <option value="image/webp">WebP</option>
        </select>

        {showQuality && (
          <label className="quality-field">
            Qualidade: {quality}%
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
          {isBusy ? 'Processando…' : 'Converter'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <img src={state.previewUrl} alt="Imagem convertida" />
          {reduction !== null && (
            <p className="reduction">
              {reduction >= 0 ? `${reduction}% menor que o original` : `${Math.abs(reduction)}% maior que o original`}
            </p>
          )}
          <button
            type="button"
            onClick={() => downloadBlob(state.blob, `convertida.${extensionForMimeType(state.blob.type)}`)}
          >
            Baixar imagem
          </button>
        </div>
      )}

      <p className="hint">Processado inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
