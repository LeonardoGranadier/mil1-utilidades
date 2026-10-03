import { useState } from 'react';
import { useLanguage } from '../context/useLanguage';
import './DonateButton.css';

const PIX_KEY = 'leogranadier@gmail.com';

export function DonateButton() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  function toggle() {
    setCopied(false);
    setOpen((current) => !current);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(PIX_KEY);
      setCopied(true);
    } catch {
      // Clipboard pode ser bloqueado pelo navegador; falha silenciosa é aceitável aqui.
    }
  }

  return (
    <div className="donate">
      <button type="button" className="donate-trigger" onClick={toggle} aria-expanded={open}>
        {t.donate.trigger}
      </button>

      {open && (
        <div className="donate-panel">
          <p>{t.donate.message}</p>
          <div className="donate-key-row">
            <code>{PIX_KEY}</code>
            <button type="button" onClick={handleCopy}>
              {copied ? t.donate.copied : t.donate.copy}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
