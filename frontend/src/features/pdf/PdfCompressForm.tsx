import { useState } from 'react';
import { compressPdf, type PdfCompressionQuality } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfCompressForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob; originalSize: number }
  | { phase: 'error'; message: string };

function formatSize(bytes: number): string {
  return `${(bytes / 1024).toFixed(0)} KB`;
}

export function PdfCompressForm() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState<PdfCompressionQuality>('ebook');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await compressPdf(file, quality);
      setState({ phase: 'success', blob, originalSize: file.size });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  return (
    <section className="pdf-compress-form">
      <h2>Comprimir PDF</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="pdf-compress-file" className="sr-only">
          Arquivo PDF
        </label>
        <input
          id="pdf-compress-file"
          type="file"
          accept="application/pdf"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="pdf-compress-quality" className="sr-only">
          Qualidade da compressão
        </label>
        <select
          id="pdf-compress-quality"
          value={quality}
          onChange={(event) => setQuality(event.target.value as PdfCompressionQuality)}
        >
          <option value="screen">Menor tamanho</option>
          <option value="ebook">Equilibrado</option>
          <option value="printer">Melhor qualidade</option>
        </select>
        <button type="submit" disabled={!file || state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Comprimindo…' : 'Comprimir'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <p>
            {formatSize(state.originalSize)} → {formatSize(state.blob.size)}{' '}
            ({Math.round((1 - state.blob.size / state.originalSize) * 100)}% menor)
          </p>
          <button type="button" onClick={() => downloadBlob(state.blob, 'comprimido.pdf')}>
            Baixar PDF comprimido
          </button>
        </div>
      )}
    </section>
  );
}
