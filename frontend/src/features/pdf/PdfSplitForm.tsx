import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { FileDropZone } from '../../components/FileDropZone';
import { splitPdf } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfSplitForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Separar PDF em múltiplos arquivos',
    groups: 'Grupos de páginas',
    placeholder: 'ex.: 1-3;4-6;7',
    submit: 'Separar PDF',
    submitting: 'Separando…',
    hint: 'Cada grupo separado por ";" vira um PDF (ex.: "1-3;4-6;7" gera 3 arquivos). Dentro de cada grupo, use vírgula ou intervalo (1,3,5-7).',
    download: 'Baixar .zip',
    fileName: 'paginas-separadas.zip',
    unknown: 'Erro desconhecido',
    file: 'Arquivo PDF',
  },
  en: {
    heading: 'Split PDF',
    groups: 'Page groups',
    placeholder: 'e.g. 1-3;4-6;7',
    submit: 'Split PDF',
    submitting: 'Splitting…',
    hint: 'Each group separated by ";" becomes a PDF (e.g. "1-3;4-6;7" creates 3 files). Inside a group, use commas or ranges (1,3,5-7).',
    download: 'Download .zip',
    fileName: 'split-pages.zip',
    unknown: 'Unknown error',
    file: 'PDF file',
  },
};

export function PdfSplitForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [groups, setGroups] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || !groups.trim()) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await splitPdf(file, groups.trim());
      setState({ phase: 'success', blob });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : t.unknown,
      });
    }
  }

  return (
    <section className="pdf-split-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-split-file"
          srLabel={t.file}
          accept="application/pdf"
          disabled={state.phase === 'loading'}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setState({ phase: 'idle' });
          }}
        />
        <label htmlFor="pdf-split-groups" className="sr-only">
          {t.groups}
        </label>
        <input
          id="pdf-split-groups"
          type="text"
          placeholder={t.placeholder}
          value={groups}
          onChange={(event) => setGroups(event.target.value)}
        />
        <button type="submit" disabled={!file || !groups.trim() || state.phase === 'loading'}>
          {state.phase === 'loading' ? t.submitting : t.submit}
        </button>
      </form>

      <p className="hint">
        {t.hint}
      </p>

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
