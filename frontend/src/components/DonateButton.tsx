import { useState } from 'react';
import './DonateButton.css';

const PIX_KEY = 'leogranadier@gmail.com';

export function DonateButton() {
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
        ☕ Apoie o projeto
      </button>

      {open && (
        <div className="donate-panel">
          <p>Gostou do site? Um PIX de qualquer valor ajuda a manter no ar.</p>
          <div className="donate-key-row">
            <code>{PIX_KEY}</code>
            <button type="button" onClick={handleCopy}>
              {copied ? 'Copiado!' : 'Copiar chave'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
