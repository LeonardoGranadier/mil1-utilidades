import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { extractColorPalette, type PaletteColor } from '../../utils/extractColorPalette';
import './ColorPaletteForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'result'; colors: PaletteColor[] }
  | { phase: 'error'; message: string };

// Texto de dentro do formulário (ADR-069, rodada da categoria Imagens) —
// mesmo padrão do piloto de Links (ADR-068): dicionário co-locado. Mensagens
// de erro lançadas pelos utils de imagem (ex.: "Não foi possível processar
// essa imagem.") continuam em PT — ver ADR-069, "Fora de escopo".
const TEXT = {
  pt: {
    heading: 'Paleta de cores',
    fileLabel: 'Imagem',
    submitting: 'Extraindo…',
    submit: 'Extrair cores',
    copied: 'Copiado!',
    hint: 'Clique numa cor para copiar o código hexadecimal. Processado inteiro no seu navegador.',
    unknownError: 'Erro desconhecido',
  },
  en: {
    heading: 'Color palette',
    fileLabel: 'Image',
    submitting: 'Extracting…',
    submit: 'Extract colors',
    copied: 'Copied!',
    hint: 'Click a color to copy its hex code. Processed entirely in your browser.',
    unknownError: 'Unknown error',
  },
};

export function ColorPaletteForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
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
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="color-palette-file"
          srLabel={t.fileLabel}
          accept="image/jpeg,image/png,image/webp"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          {state.colors.map((color) => (
            <button key={color.hex} type="button" className="swatch" onClick={() => handleCopy(color.hex)}>
              <span className="swatch-color" style={{ background: color.hex }} aria-hidden="true" />
              <span className="swatch-label">
                {copiedHex === color.hex ? t.copied : color.hex} · {color.percent}%
              </span>
            </button>
          ))}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
