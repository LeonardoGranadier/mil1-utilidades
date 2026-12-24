import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { useLanguage } from '../../context/useLanguage';
import { buildWhatsappLink } from '../../utils/whatsappLink';
import '../utils/local-tool-shared.css';

const TEXT = {
  pt: {
    heading: 'Link direto para WhatsApp',
    number: 'Número do WhatsApp com DDD',
    message: 'Mensagem pronta (opcional)',
    messagePlaceholder: 'Olá! Vi seu anúncio e quero saber mais.',
    generate: 'Gerar link',
    error: 'Número inválido. Use DDD e número, como (14) 99999-1234. Para outro país, comece com + e o código do país.',
    open: 'Testar no WhatsApp',
    hint: 'Montado no seu navegador — o número e a mensagem não são enviados para nossos servidores.',
  },
  en: {
    heading: 'Direct WhatsApp link',
    number: 'WhatsApp number with area code',
    message: 'Pre-filled message (optional)',
    messagePlaceholder: 'Hi! I saw your ad and would like to know more.',
    generate: 'Generate link',
    error: 'Invalid number. For Brazil, use area code and number, like (14) 99999-1234. For other countries, start with + and the country code.',
    open: 'Test on WhatsApp',
    hint: 'Built in your browser — the number and the message are not sent to our servers.',
  },
};

export function WhatsappLinkForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [number, setNumber] = useState('');
  const [message, setMessage] = useState('');
  const [link, setLink] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  function clearResult() {
    setLink(null);
    setFailed(false);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const built = buildWhatsappLink(number, message);
    setLink(built);
    setFailed(built === null);
  }

  return (
    <section className="local-tool-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="whatsapp-number">{t.number}</label>
        <input
          id="whatsapp-number"
          type="tel"
          autoComplete="off"
          placeholder="(14) 99999-1234"
          value={number}
          onChange={(event) => {
            setNumber(event.target.value);
            clearResult();
          }}
        />
        <label htmlFor="whatsapp-message">{t.message}</label>
        <textarea
          id="whatsapp-message"
          rows={4}
          placeholder={t.messagePlaceholder}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            clearResult();
          }}
        />
        <div className="local-tool-actions">
          <button type="submit">{t.generate}</button>
        </div>
      </form>

      {failed && (
        <p className="error" role="alert">
          {t.error}
        </p>
      )}

      {link && (
        <div className="result">
          <p className="local-tool-code">{link}</p>
          <div className="local-tool-actions">
            <ShareButton key={link} text={link} />
            <a href={link} target="_blank" rel="noopener noreferrer">
              {t.open}
            </a>
          </div>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
