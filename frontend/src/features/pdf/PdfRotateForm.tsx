import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { FileDropZone } from '../../components/FileDropZone';
import { rotatePdf } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfRotateForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Girar páginas de PDF',
    angle: 'Ângulo de rotação',
    clockwise: 'Girar 90° (sentido horário)',
    counterclockwise: 'Girar 90° (sentido anti-horário)',
    half: 'Girar 180°',
    submit: 'Girar PDF',
    submitting: 'Girando…',
    hint: 'Gira todas as páginas do PDF pelo ângulo escolhido.',
    download: 'Baixar PDF',
    fileName: 'girado.pdf',
    unknown: 'Erro desconhecido',
    file: 'Arquivo PDF',
  },
  en: {
    heading: 'Rotate pages',
    angle: 'Rotation angle',
    clockwise: 'Rotate 90° (clockwise)',
    counterclockwise: 'Rotate 90° (counterclockwise)',
    half: 'Rotate 180°',
    submit: 'Rotate PDF',
    submitting: 'Rotating…',
    hint: 'Rotates every page of the PDF by the chosen angle.',
    download: 'Download PDF',
    fileName: 'rotated.pdf',
    unknown: 'Unknown error',
    file: 'PDF file',
  },
};

export function PdfRotateForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [angle, setAngle] = useState('90');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await rotatePdf(file, angle);
      setState({ phase: 'success', blob });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : t.unknown,
      });
    }
  }

  return (
    <section className="pdf-rotate-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-rotate-file"
          srLabel={t.file}
          accept="application/pdf"
          disabled={state.phase === 'loading'}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setState({ phase: 'idle' });
          }}
        />
        <label htmlFor="pdf-rotate-angle" className="sr-only">
          {t.angle}
        </label>
        <select id="pdf-rotate-angle" value={angle} onChange={(event) => setAngle(event.target.value)}>
          <option value="90">{t.clockwise}</option>
          <option value="-90">{t.counterclockwise}</option>
          <option value="180">{t.half}</option>
        </select>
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
