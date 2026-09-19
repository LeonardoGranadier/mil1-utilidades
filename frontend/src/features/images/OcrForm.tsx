import { useState } from 'react';
import { extractTextFromImage } from '../../services/images';
import { downloadTextFile } from '../../utils/downloadText';
import './OcrForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; text: string }
  | { phase: 'error'; message: string };

export function OcrForm() {
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [copied, setCopied] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      return;
    }

    setState({ phase: 'loading' });
    setCopied(false);

    try {
      const result = await extractTextFromImage(file);
      setState({ phase: 'success', text: result.text });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  async function handleCopy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard pode ser bloqueado pelo navegador; falha silenciosa é aceitável aqui.
    }
  }

  return (
    <section className="ocr-form">
      <h2>Imagem para texto (OCR)</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="ocr-file" className="sr-only">
          Imagem
        </label>
        <input
          id="ocr-file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <button type="submit" disabled={!file || state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Extraindo…' : 'Extrair texto'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <textarea readOnly value={state.text} rows={6} />
          <div className="actions">
            <button type="button" onClick={() => handleCopy(state.text)}>
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
            <button type="button" onClick={() => downloadTextFile(state.text, 'texto-extraido.txt')}>
              Baixar .txt
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
