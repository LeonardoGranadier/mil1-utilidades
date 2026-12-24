import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { useLanguage } from '../../context/useLanguage';
import { downloadDataUrl } from '../../utils/downloadDataUrl';
import { generateQrCodeDataUrl } from '../../utils/generateQrCodeDataUrl';
import { buildPixPayload, PIX_KEY_TYPES, type PixInput, type PixKeyType } from '../../utils/pixPayload';
import './local-tool-shared.css';

const TEXT = {
  pt: {
    heading: 'Gerador de Pix (QR Code e copia e cola)',
    keyType: 'Tipo de chave',
    keyTypes: { cpf: 'CPF', cnpj: 'CNPJ', phone: 'Celular', email: 'E-mail', random: 'Chave aleatória' },
    key: 'Chave Pix',
    name: 'Nome de quem recebe',
    city: 'Cidade de quem recebe',
    amount: 'Valor em R$ (opcional)',
    description: 'Descrição (opcional)',
    generate: 'Gerar Pix',
    errors: {
      key: 'Chave inválida para o tipo escolhido. Confira os números ou escolha outro tipo.',
      name: 'Digite o nome de quem recebe.',
      city: 'Digite a cidade de quem recebe.',
      amount: 'Valor inválido. Use no máximo dois centavos, como 25,90, ou deixe em branco.',
      description: 'A descrição ficou longa demais junto com essa chave. Encurte o texto.',
      qr: 'Não foi possível gerar o QR Code.',
    },
    qrAlt: 'QR Code do Pix',
    copyPaste: 'Pix copia e cola',
    download: 'Baixar QR Code',
    warning:
      'Antes de divulgar, teste no app do seu banco e confira se aparece o nome certo. Esta ferramenta não consulta o banco, então não sabe se a chave existe.',
    hint: 'Gerado inteiro no seu navegador — sua chave não é enviada para nossos servidores. Nome e cidade saem sem acento, com até 25 e 15 letras.',
  },
  en: {
    heading: 'Pix generator (QR code and copy-paste code)',
    keyType: 'Key type',
    keyTypes: { cpf: 'CPF', cnpj: 'CNPJ', phone: 'Mobile phone', email: 'Email', random: 'Random key' },
    key: 'Pix key',
    name: "Recipient's name",
    city: "Recipient's city",
    amount: 'Amount in R$ (optional)',
    description: 'Description (optional)',
    generate: 'Generate Pix',
    errors: {
      key: 'This key is not valid for the chosen type. Check it or choose another type.',
      name: "Enter the recipient's name.",
      city: "Enter the recipient's city.",
      amount: 'Invalid amount. Use at most two decimal places, like 25.90, or leave it blank.',
      description: 'The description is too long together with this key. Shorten it.',
      qr: 'Could not generate the QR code.',
    },
    qrAlt: 'Pix QR code',
    copyPaste: 'Pix copy-paste code',
    download: 'Download QR code',
    warning:
      'Before sharing, test it in your banking app and check that the right name appears. This tool does not contact any bank, so it cannot tell whether the key exists.',
    hint: 'Generated entirely in your browser — your key is not sent to our servers. Name and city have accents removed, up to 25 and 15 letters.',
  },
};

const EMPTY: PixInput = { keyType: 'cpf', key: '', name: '', city: '', amount: '', description: '' };

export function PixGeneratorForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [input, setInput] = useState<PixInput>(EMPTY);
  const [result, setResult] = useState<{ payload: string; dataUrl: string } | null>(null);
  const [error, setError] = useState<keyof typeof t.errors | null>(null);

  // Mudou um campo, o código antigo some: um Pix com valor ou chave que não
  // são mais os da tela faria a pessoa cobrar errado.
  function update(change: Partial<PixInput>) {
    setInput((current) => ({ ...current, ...change }));
    setResult(null);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const built = buildPixPayload(input);
    if (!built.ok) {
      setResult(null);
      setError(built.error);
      return;
    }
    try {
      const dataUrl = await generateQrCodeDataUrl(built.payload);
      setError(null);
      setResult({ payload: built.payload, dataUrl });
    } catch {
      setResult(null);
      setError('qr');
    }
  }

  const textField = (field: 'key' | 'name' | 'city' | 'amount' | 'description', inputMode?: 'decimal') => (
    <div>
      <label htmlFor={`pix-${field}`}>{t[field]}</label>
      <input
        id={`pix-${field}`}
        type="text"
        inputMode={inputMode}
        autoComplete="off"
        value={input[field]}
        onChange={(event) => update({ [field]: event.target.value })}
      />
    </div>
  );

  return (
    <section className="local-tool-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <div className="local-tool-row">
          <div>
            <label htmlFor="pix-key-type">{t.keyType}</label>
            <select id="pix-key-type" value={input.keyType} onChange={(event) => update({ keyType: event.target.value as PixKeyType })}>
              {PIX_KEY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {t.keyTypes[type]}
                </option>
              ))}
            </select>
          </div>
          {textField('key')}
        </div>
        <div className="local-tool-row">
          {textField('name')}
          {textField('city')}
        </div>
        <div className="local-tool-row">
          {textField('amount', 'decimal')}
          {textField('description')}
        </div>
        <div className="local-tool-actions">
          <button type="submit">{t.generate}</button>
        </div>
      </form>

      {error && (
        <p className="error" role="alert">
          {t.errors[error]}
        </p>
      )}

      {result && (
        <div className="result">
          <img src={result.dataUrl} alt={t.qrAlt} />
          <p>
            <strong>{t.copyPaste}</strong>
          </p>
          <p className="local-tool-code">{result.payload}</p>
          <div className="local-tool-actions">
            <ShareButton key={result.payload} text={result.payload} />
            <button type="button" onClick={() => downloadDataUrl(result.dataUrl, 'pix.png')}>
              {t.download}
            </button>
          </div>
          <p className="hint">{t.warning}</p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
