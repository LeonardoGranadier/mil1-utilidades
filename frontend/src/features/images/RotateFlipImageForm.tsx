import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { extensionForMimeType } from '../../utils/canvasToBlob';
import { downloadBlob } from '../../utils/downloadBlob';
import { rotateFlipImage, type ImageRotation } from '../../utils/rotateFlipImage';
import './RotateFlipImageForm.css';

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
    heading: 'Girar/espelhar imagem',
    fileLabel: 'Imagem',
    rotationLabel: 'Ângulo de rotação',
    noRotation: 'Sem rotação',
    rotate90: 'Girar 90° (sentido horário)',
    rotate180: 'Girar 180°',
    rotate270: 'Girar 90° (sentido anti-horário)',
    flipH: 'Espelhar horizontalmente',
    flipV: 'Espelhar verticalmente',
    submitting: 'Processando…',
    submit: 'Aplicar',
    previewAlt: 'Imagem girada/espelhada',
    download: 'Baixar imagem',
    fileName: 'girada',
    hint: 'Processado inteiro no seu navegador — nada é enviado para nossos servidores.',
    unknownError: 'Erro desconhecido',
  },
  en: {
    heading: 'Rotate/flip image',
    fileLabel: 'Image',
    rotationLabel: 'Rotation angle',
    noRotation: 'No rotation',
    rotate90: 'Rotate 90° (clockwise)',
    rotate180: 'Rotate 180°',
    rotate270: 'Rotate 90° (counterclockwise)',
    flipH: 'Flip horizontally',
    flipV: 'Flip vertically',
    submitting: 'Processing…',
    submit: 'Apply',
    previewAlt: 'Rotated/flipped image',
    download: 'Download image',
    fileName: 'rotated',
    hint: 'Processed entirely in your browser — nothing is sent to our servers.',
    unknownError: 'Unknown error',
  },
};

export function RotateFlipImageForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="rotate-flip-image-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="rotate-flip-image-file"
          srLabel={t.fileLabel}
          accept="image/jpeg,image/png,image/webp"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />

        <label htmlFor="rotate-flip-rotation" className="sr-only">
          {t.rotationLabel}
        </label>
        <select
          id="rotate-flip-rotation"
          value={rotation}
          onChange={(event) => setRotation(Number(event.target.value) as ImageRotation)}
        >
          <option value={0}>{t.noRotation}</option>
          <option value={90}>{t.rotate90}</option>
          <option value={180}>{t.rotate180}</option>
          <option value={270}>{t.rotate270}</option>
        </select>

        <div className="flip-options">
          <label>
            <input type="checkbox" checked={flipHorizontal} onChange={(event) => setFlipHorizontal(event.target.checked)} />
            {t.flipH}
          </label>
          <label>
            <input type="checkbox" checked={flipVertical} onChange={(event) => setFlipVertical(event.target.checked)} />
            {t.flipV}
          </label>
        </div>

        <button type="submit" disabled={!file || isBusy}>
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
