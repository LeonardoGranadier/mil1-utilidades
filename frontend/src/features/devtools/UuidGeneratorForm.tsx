import { useState } from 'react';
import { downloadTextFile } from '../../utils/downloadText';
import './devtools-shared.css';

const MIN_QUANTITY = 1;
const MAX_QUANTITY = 100;

function clampQuantity(value: string): number {
  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Number(value) || MIN_QUANTITY));
}

export function UuidGeneratorForm() {
  // Guardado como string (não number) — clampar a cada tecla digitada
  // atrapalha reescrever o campo (ex.: apagar tudo pra digitar de novo);
  // o clamp real acontece só ao gerar e ao sair do campo (onBlur).
  const [quantityInput, setQuantityInput] = useState('1');
  const [uuids, setUuids] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  function handleGenerate() {
    setCopied(false);
    const quantity = clampQuantity(quantityInput);
    setQuantityInput(String(quantity));
    setUuids(Array.from({ length: quantity }, () => crypto.randomUUID()));
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(uuids.join('\n'));
      setCopied(true);
    } catch {
      // Clipboard pode ser bloqueado pelo navegador; falha silenciosa é aceitável aqui.
    }
  }

  return (
    <section className="devtools-form">
      <h3>Gerador de UUID</h3>

      <label htmlFor="uuid-quantity">Quantidade (1 a 100)</label>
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
          Gerar
        </button>
      </div>

      {uuids.length > 0 && (
        <div className="result">
          <textarea readOnly rows={Math.min(uuids.length, 10)} value={uuids.join('\n')} />
          <div className="devtools-actions">
            <button type="button" onClick={handleCopy}>
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
            <button type="button" onClick={() => downloadTextFile(uuids.join('\n'), 'uuids.txt')}>
              Baixar .txt
            </button>
          </div>
        </div>
      )}

      <p className="hint">Gerado com `crypto.randomUUID()`, nativo do navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
