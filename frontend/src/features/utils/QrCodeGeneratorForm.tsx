import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { downloadDataUrl } from '../../utils/downloadDataUrl';
import { generateQrCodeDataUrl } from '../../utils/generateQrCodeDataUrl';
import './QrCodeGeneratorForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'result'; dataUrl: string }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Gerador de QR Code',
    text: 'Texto ou link',
    placeholder: 'https://exemplo.com ou qualquer texto',
    submit: 'Gerar',
    submitting: 'Gerando…',
    error: 'Não foi possível gerar o QR Code — o texto pode ser longo demais.',
    alt: (text: string) => `QR Code para "${text}"`,
    download: 'Baixar PNG',
    hint: 'Gerado inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'QR code generator',
    text: 'Text or link',
    placeholder: 'https://example.com or any text',
    submit: 'Generate',
    submitting: 'Generating…',
    error: 'Could not generate the QR code. The text may be too long.',
    alt: (text: string) => `QR code for "${text}"`,
    download: 'Download PNG',
    hint: 'Made entirely in your browser. Nothing is sent to our servers.',
  },
};

export function QrCodeGeneratorForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [text, setText] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'loading' });

    try {
      const dataUrl = await generateQrCodeDataUrl(text);
      setState({ phase: 'result', dataUrl });
    } catch {
      setState({ phase: 'error', message: t.error });
    }
  }

  const isBusy = state.phase === 'loading';

  return (
    <section className="qrcode-generator-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="qrcode-text" className="sr-only">
          {t.text}
        </label>
        <input
          id="qrcode-text"
          type="text"
          required
          placeholder={t.placeholder}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button type="submit" disabled={isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'result' && (
        <div className="result">
          <img src={state.dataUrl} alt={t.alt(text)} />
          <button type="button" onClick={() => downloadDataUrl(state.dataUrl, 'qrcode.png')}>
            {t.download}
          </button>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
