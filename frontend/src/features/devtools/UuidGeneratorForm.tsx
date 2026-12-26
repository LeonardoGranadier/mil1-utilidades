import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { downloadTextFile } from '../../utils/downloadText';
import './devtools-shared.css';

const MIN_QUANTITY = 1;
const MAX_QUANTITY = 100;

function clampQuantity(value: string): number {
  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.trunc(Number(value)) || MIN_QUANTITY));
}

const TEXT = {
  pt: {
    heading: 'Gerador de UUID',
    quantity: 'Quantidade (1 a 100)',
    submit: 'Gerar',
    download: 'Baixar .txt',
    hint: 'Gerado com `crypto.randomUUID()`, nativo do navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'UUID generator',
    quantity: 'Quantity (1 to 100)',
    submit: 'Generate',
    download: 'Download .txt',
    hint: "Generated with the browser's own `crypto.randomUUID()`. Nothing is sent to our servers.",
  },
};

export function UuidGeneratorForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  // Guardado como string (não number) — clampar a cada tecla digitada
  // atrapalha reescrever o campo (ex.: apagar tudo pra digitar de novo);
  // o clamp real acontece só ao gerar e ao sair do campo (onBlur).
  const [quantityInput, setQuantityInput] = useState('1');
  const [uuids, setUuids] = useState<string[]>([]);

  function handleGenerate() {
    const quantity = clampQuantity(quantityInput);
    setQuantityInput(String(quantity));
    setUuids(Array.from({ length: quantity }, () => crypto.randomUUID()));
  }

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <label htmlFor="uuid-quantity">{t.quantity}</label>
      <input
        id="uuid-quantity"
        type="number"
        min={MIN_QUANTITY}
        max={MAX_QUANTITY}
        value={quantityInput}
        onChange={(event) => setQuantityInput(event.target.value)}
        onBlur={() => setQuantityInput(String(clampQuantity(quantityInput)))}
      />

      <div className="devtools-actions">
        <button type="button" onClick={handleGenerate}>
          {t.submit}
        </button>
      </div>

      {uuids.length > 0 && (
        <div className="result">
          <textarea readOnly rows={Math.min(uuids.length, 10)} value={uuids.join('\n')} />
          <div className="devtools-actions">
            <ShareButton key={uuids.join('\n')} text={uuids.join('\n')} />
            <button type="button" onClick={() => downloadTextFile(uuids.join('\n'), 'uuids.txt')}>
              {t.download}
            </button>
          </div>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
