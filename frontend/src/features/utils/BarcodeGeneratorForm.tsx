import { useState } from 'react';
import { downloadDataUrl } from '../../utils/downloadDataUrl';
import { generateBarcodeDataUrl, type BarcodeFormat } from '../../utils/generateBarcodeDataUrl';
import './BarcodeGeneratorForm.css';

type FormState = { phase: 'idle' } | { phase: 'result'; dataUrl: string } | { phase: 'error'; message: string };

export function BarcodeGeneratorForm() {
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
        message: `Não foi possível gerar um código ${format} com esse texto — confira se o valor é compatível com o formato escolhido.`,
      });
    }
  }

  return (
    <section className="barcode-generator-form">
      <h3>Gerador de código de barras</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="barcode-format" className="sr-only">
          Formato do código de barras
        </label>
        <select id="barcode-format" value={format} onChange={(event) => setFormat(event.target.value as BarcodeFormat)}>
          <option value="CODE128">Code 128 (qualquer texto)</option>
          <option value="EAN13">EAN-13 (13 dígitos)</option>
          <option value="EAN8">EAN-8 (8 dígitos)</option>
          <option value="UPC">UPC (12 dígitos)</option>
        </select>

        <label htmlFor="barcode-text" className="sr-only">
          Texto ou número
        </label>
        <input
          id="barcode-text"
          type="text"
          required
          placeholder={format === 'CODE128' ? 'ex.: PRODUTO-001' : 'ex.: 5901234123457'}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button type="submit">Gerar</button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <img src={state.dataUrl} alt={`Código de barras ${format} para "${text}"`} />
          <button type="button" onClick={() => downloadDataUrl(state.dataUrl, 'codigo-de-barras.png')}>
            Baixar PNG
          </button>
        </div>
      )}

      <p className="hint">Gerado inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
