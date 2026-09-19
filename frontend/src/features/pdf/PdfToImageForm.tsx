import { useState } from 'react';
import { pdfToImage } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfToImageForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

export function PdfToImageForm() {
  const [file, setFile] = useState<File | null>(null);
  const [page, setPage] = useState('1');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || !page.trim()) {
      return;
    }

    if (state.phase === 'success') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'loading' });

    try {
      const blob = await pdfToImage(file, page.trim());
      setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob) });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  return (
    <section className="pdf-to-image-form">
      <h2>PDF para imagem</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="pdf-to-image-file" className="sr-only">
          Arquivo PDF
        </label>
        <input
          id="pdf-to-image-file"
          type="file"
          accept="application/pdf"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="pdf-to-image-page" className="sr-only">
          Número da página
        </label>
        <input
          id="pdf-to-image-page"
          type="text"
          placeholder="página"
          value={page}
          onChange={(event) => setPage(event.target.value)}
        />
        <button type="submit" disabled={!file || !page.trim() || state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Convertendo…' : 'Converter'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <img src={state.previewUrl} alt={`Página ${page} convertida`} />
          <button type="button" onClick={() => downloadBlob(state.blob, `pagina-${page}.png`)}>
            Baixar PNG
          </button>
        </div>
      )}
    </section>
  );
}
