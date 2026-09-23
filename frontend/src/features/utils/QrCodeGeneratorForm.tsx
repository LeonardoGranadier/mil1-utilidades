import { useState } from 'react';
import { downloadDataUrl } from '../../utils/downloadDataUrl';
import { generateQrCodeDataUrl } from '../../utils/generateQrCodeDataUrl';
import './QrCodeGeneratorForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'result'; dataUrl: string }
  | { phase: 'error'; message: string };

export function QrCodeGeneratorForm() {
  const [text, setText] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });

    try {
      const dataUrl = await generateQrCodeDataUrl(text);
      setState({ phase: 'result', dataUrl });
    } catch {
      setState({ phase: 'error', message: 'Não foi possível gerar o QR Code — o texto pode ser longo demais.' });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="qrcode-generator-form">
      <h3>Gerador de QR Code</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="qrcode-text" className="sr-only">
          Texto ou link
        </label>
        <input
          id="qrcode-text"
          type="text"
          required
          placeholder="https://exemplo.com ou qualquer texto"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button type="submit" disabled={isBusy}>
          {isBusy ? 'Gerando…' : 'Gerar'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <img src={state.dataUrl} alt={`QR Code para "${text}"`} />
          <button type="button" onClick={() => downloadDataUrl(state.dataUrl, 'qrcode.png')}>
            Baixar PNG
          </button>
        </div>
      )}

      <p className="hint">Gerado inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
