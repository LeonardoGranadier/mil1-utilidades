import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { extractColorPalette, type PaletteColor } from '../../utils/extractColorPalette';
import './ColorPaletteForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'result'; colors: PaletteColor[] }
  | { phase: 'error'; message: string };

export function ColorPaletteForm() {
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) return;

    setState({ phase: 'loading' });
    setCopiedHex(null);

    try {
      const colors = await extractColorPalette(file);
      setState({ phase: 'result', colors });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  async function handleCopy(hex: string) {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
    } catch {
      // Clipboard pode ser bloqueado pelo navegador; falha silenciosa é aceitável aqui.
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="color-palette-form">
      <h3>Paleta de cores</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="color-palette-file"
          srLabel="Imagem"
          accept="image/jpeg,image/png,image/webp"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? 'Extraindo…' : 'Extrair cores'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          {state.colors.map((color) => (
            <button key={color.hex} type="button" className="swatch" onClick={() => handleCopy(color.hex)}>
              <span className="swatch-color" style={{ background: color.hex }} aria-hidden="true" />
              <span className="swatch-label">
                {copiedHex === color.hex ? 'Copiado!' : color.hex} · {color.percent}%
              </span>
            </button>
          ))}
        </div>
      )}

      <p className="hint">Clique numa cor para copiar o código hexadecimal. Processado inteiro no seu navegador.</p>
    </section>
  );
}
