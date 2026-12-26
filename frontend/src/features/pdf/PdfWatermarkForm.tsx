import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { FileDropZone } from '../../components/FileDropZone';
import { watermarkPdf } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfWatermarkForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: "Marca d'água em PDF",
    text: "Texto da marca d'água",
    placeholder: 'ex.: CONFIDENCIAL',
    submit: "Adicionar marca d'água",
    submitting: 'Adicionando…',
    hint: 'O texto aparece diagonalmente, em cinza claro, em todas as páginas.',
    download: 'Baixar PDF',
    fileName: 'com-marca-dagua.pdf',
    unknown: 'Erro desconhecido',
    file: 'Arquivo PDF',
  },
  en: {
    heading: 'Watermark',
    text: 'Watermark text',
    placeholder: 'e.g. CONFIDENTIAL',
    submit: 'Add watermark',
    submitting: 'Adding…',
    hint: 'The text appears diagonally, in light gray, on every page.',
    download: 'Download PDF',
    fileName: 'watermarked.pdf',
    unknown: 'Unknown error',
    file: 'PDF file',
  },
};

export function PdfWatermarkForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || !text.trim()) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await watermarkPdf(file, text.trim());
      setState({ phase: 'success', blob });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : t.unknown,
      });
    }
  }

  return (
    <section className="pdf-watermark-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-watermark-file"
          srLabel={t.file}
          accept="application/pdf"
          disabled={state.phase === 'loading'}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setState({ phase: 'idle' });
          }}
        />
        <label htmlFor="pdf-watermark-text" className="sr-only">
          {t.text}
        </label>
        <input
          id="pdf-watermark-text"
          type="text"
          placeholder={t.placeholder}
          maxLength={100}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button type="submit" disabled={!file || !text.trim() || state.phase === 'loading'}>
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
