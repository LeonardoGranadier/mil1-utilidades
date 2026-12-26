import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { FileDropZone } from '../../components/FileDropZone';
import { imageToPdf } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './ImageToPdfForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Imagem para PDF',
    image: 'Imagem',
    submit: 'Converter',
    submitting: 'Convertendo…',
    hint: 'Apenas JPEG ou PNG.',
    download: 'Baixar PDF',
    fileName: 'imagem.pdf',
    unknown: 'Erro desconhecido',
  },
  en: {
    heading: 'Image → PDF',
    image: 'Image',
    submit: 'Convert',
    submitting: 'Converting…',
    hint: 'JPEG or PNG only.',
    download: 'Download PDF',
    fileName: 'image.pdf',
    unknown: 'Unknown error',
  },
};

export function ImageToPdfForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await imageToPdf(file);
      setState({ phase: 'success', blob });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : t.unknown,
      });
    }
  }

  return (
    <section className="image-to-pdf-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="image-to-pdf-file"
          srLabel={t.image}
          accept="image/jpeg,image/png"
          disabled={state.phase === 'loading'}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setState({ phase: 'idle' });
          }}
        />
        <button type="submit" disabled={!file || state.phase === 'loading'}>
          {state.phase === 'loading' ? t.submitting : t.submit}
        </button>
      </form>

      <p className="hint">{t.hint}</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <button type="button" onClick={() => downloadBlob(state.blob, t.fileName)}>
            {t.download}
          </button>
        </div>
      )}
    </section>
  );
}
