import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { FileDropZone } from '../../components/FileDropZone';
import { unlockPdf } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfUnlockForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Desbloquear PDF',
    protectedFile: 'Arquivo PDF protegido',
    password: 'Senha atual do PDF',
    submit: 'Desbloquear PDF',
    submitting: 'Desbloqueando…',
    hint: 'Precisa saber a senha atual — isso remove a proteção, não quebra uma senha esquecida.',
    download: 'Baixar PDF sem senha',
    fileName: 'desbloqueado.pdf',
    unknown: 'Erro desconhecido',
  },
  en: {
    heading: 'Unlock PDF',
    protectedFile: 'Protected PDF file',
    password: 'Current PDF password',
    submit: 'Unlock PDF',
    submitting: 'Unlocking…',
    hint: 'You need to know the current password. This removes the protection; it does not crack a forgotten password.',
    download: 'Download PDF without password',
    fileName: 'unlocked.pdf',
    unknown: 'Unknown error',
  },
};

export function PdfUnlockForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || !password) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await unlockPdf(file, password);
      setState({ phase: 'success', blob });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : t.unknown,
      });
    }
  }

  return (
    <section className="pdf-unlock-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-unlock-file"
          srLabel={t.protectedFile}
          accept="application/pdf"
          disabled={state.phase === 'loading'}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setState({ phase: 'idle' });
          }}
        />
        <label htmlFor="pdf-unlock-password" className="sr-only">
          {t.password}
        </label>
        <input
          id="pdf-unlock-password"
          type="password"
          placeholder={t.password}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <button type="submit" disabled={!file || !password || state.phase === 'loading'}>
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
