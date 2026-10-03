import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { extensionForMimeType } from '../../utils/canvasToBlob';
import { downloadBlob } from '../../utils/downloadBlob';
import { watermarkImage } from '../../utils/watermarkImage';
import './ImageWatermarkForm.css';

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
    heading: "Marca d'água em imagem",
    fileLabel: 'Imagem',
    textLabel: "Texto da marca d'água",
    placeholder: 'ex.: RASCUNHO',
    submitting: 'Aplicando…',
    submit: 'Aplicar marca d’água',
    previewAlt: "Imagem com marca d'água",
    download: 'Baixar imagem',
    fileName: 'marca-dagua',
    hint: 'Processado inteiro no seu navegador — nada é enviado para nossos servidores.',
    unknownError: 'Erro desconhecido',
  },
  en: {
    heading: 'Image watermark',
    fileLabel: 'Image',
    textLabel: 'Watermark text',
    placeholder: 'e.g. DRAFT',
    submitting: 'Applying…',
    submit: 'Apply watermark',
    previewAlt: 'Watermarked image',
    download: 'Download image',
    fileName: 'watermarked',
    hint: 'Processed entirely in your browser — nothing is sent to our servers.',
    unknownError: 'Unknown error',
  },
};

export function ImageWatermarkForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="image-watermark-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="image-watermark-file"
          srLabel={t.fileLabel}
          accept="image/jpeg,image/png,image/webp"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />

        <label htmlFor="image-watermark-text" className="sr-only">
          {t.textLabel}
        </label>
        <input
          id="image-watermark-text"
          type="text"
          required
          placeholder={t.placeholder}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />

        <button type="submit" disabled={!file || !text.trim() || isBusy}>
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
