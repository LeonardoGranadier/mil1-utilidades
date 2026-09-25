import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { CASE_LABELS, CASE_TYPES, convertCase } from '../../utils/caseConverter';
import './devtools-shared.css';

export function CaseConverterForm() {
  const [input, setInput] = useState('');

  const hasInput = input.trim().length > 0;

  return (
    <section className="devtools-form">
      <h3>Conversor de case</h3>

      <label htmlFor="case-converter-input" className="sr-only">
        Texto de entrada
      </label>
      <input
        id="case-converter-input"
        type="text"
        placeholder="Ex.: hello_world, HelloWorld, hello-world..."
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />

      {hasInput && (
        <div className="result">
          <table>
            <tbody>
              {CASE_TYPES.map((type) => {
                const output = convertCase(input, type);
                return (
                  <tr key={type}>
                    <th scope="row">{CASE_LABELS[type]}</th>
                    <td>{output}</td>
                    <td>
                      <ShareButton key={output} text={output} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
