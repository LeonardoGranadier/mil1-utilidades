import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { downloadDataUrl } from '../../utils/downloadDataUrl';
import { generateBarcodeDataUrl, type BarcodeFormat } from '../../utils/generateBarcodeDataUrl';
import './BarcodeGeneratorForm.css';

type FormState = { phase: 'idle' } | { phase: 'result'; dataUrl: string } | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Gerador de código de barras',
    format: 'Formato do código de barras',
    anyText: 'qualquer texto',
    digits: 'dígitos',
    text: 'Texto ou número',
    textExample: 'ex.: PRODUTO-001',
    numberExample: 'ex.: 5901234123457',
    submit: 'Gerar',
    error: (format: string) => `Não foi possível gerar um código ${format} com esse texto — confira se o valor é compatível com o formato escolhido.`,
    alt: (format: string, text: string) => `Código de barras ${format} para "${text}"`,
    file: 'codigo-de-barras.png',
    download: 'Baixar PNG',
    hint: 'Gerado inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Barcode generator',
    format: 'Barcode format',
    anyText: 'any text',
    digits: 'digits',
    text: 'Text or number',
    textExample: 'e.g. PRODUCT-001',
    numberExample: 'e.g. 5901234123457',
    submit: 'Generate',
    error: (format: string) => `Could not generate this barcode as ${format}. Check that the value fits the chosen format.`,
    alt: (format: string, text: string) => `${format} barcode for "${text}"`,
    file: 'barcode.png',
    download: 'Download PNG',
    hint: 'Made entirely in your browser. Nothing is sent to our servers.',
  },
};

export function BarcodeGeneratorForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [text, setText] = useState('');
  const [format, setFormat] = useState<BarcodeFormat>('CODE128');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    try {
      const dataUrl = generateBarcodeDataUrl(text, format);
      setState({ phase: 'result', dataUrl });
    } catch {
      setState({
        phase: 'error',
        message: t.error(format),
      });
    }
  }

  return (
    <section className="barcode-generator-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="barcode-format" className="sr-only">
          {t.format}
        </label>
        <select id="barcode-format" value={format} onChange={(event) => setFormat(event.target.value as BarcodeFormat)}>
          <option value="CODE128">Code 128 ({t.anyText})</option>
          <option value="EAN13">EAN-13 (13 {t.digits})</option>
          <option value="EAN8">EAN-8 (8 {t.digits})</option>
          <option value="UPC">UPC (12 {t.digits})</option>
        </select>

        <label htmlFor="barcode-text" className="sr-only">
          {t.text}
        </label>
        <input
          id="barcode-text"
          type="text"
          required
          placeholder={format === 'CODE128' ? t.textExample : t.numberExample}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button type="submit">{t.submit}</button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <img src={state.dataUrl} alt={t.alt(format, text)} />
          <button type="button" onClick={() => downloadDataUrl(state.dataUrl, t.file)}>
            {t.download}
          </button>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
