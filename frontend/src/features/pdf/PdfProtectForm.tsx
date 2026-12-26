import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { FileDropZone } from '../../components/FileDropZone';
import { protectPdf } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfProtectForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Proteger PDF com senha',
    password: 'Senha (mínimo 4 caracteres)',
    submit: 'Proteger PDF',
    submitting: 'Protegendo…',
    hint: 'Guarde bem essa senha — sem ela, o PDF não abre nem aqui, nem em nenhum outro programa.',
    download: 'Baixar PDF protegido',
    fileName: 'protegido.pdf',
    unknown: 'Erro desconhecido',
    file: 'Arquivo PDF',
  },
  en: {
    heading: 'Protect PDF',
    password: 'Password (at least 4 characters)',
    submit: 'Protect PDF',
    submitting: 'Protecting…',
    hint: 'Keep this password safe. Without it, the PDF will not open here or in any other program.',
    download: 'Download protected PDF',
    fileName: 'protected.pdf',
    unknown: 'Unknown error',
    file: 'PDF file',
  },
};

export function PdfProtectForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || password.length < 4) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await protectPdf(file, password);
      setState({ phase: 'success', blob });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : t.unknown,
      });
    }
  }

  return (
    <section className="pdf-protect-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-protect-file"
          srLabel={t.file}
          accept="application/pdf"
          disabled={state.phase === 'loading'}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setState({ phase: 'idle' });
          }}
        />
        <label htmlFor="pdf-protect-password" className="sr-only">
          {t.password}
        </label>
        <input
          id="pdf-protect-password"
          type="password"
          placeholder={t.password}
          minLength={4}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <button type="submit" disabled={!file || password.length < 4 || state.phase === 'loading'}>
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
