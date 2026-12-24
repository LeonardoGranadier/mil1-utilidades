import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { validateCpfOrCnpj } from '../../utils/cpfCnpj';
import { downloadBlob } from '../../utils/downloadBlob';
import { parseNumberInput } from '../../utils/normalizeNumberInput';
import { buildReceipt, MAX_RECEIPT_AMOUNT, type ReceiptText } from '../../utils/receipt';
import { createReceiptPdf, UnsupportedCharacterError } from '../../utils/receiptPdf';
import './local-tool-shared.css';

const TEXT = {
  pt: {
    heading: 'Gerador de recibo',
    amount: 'Valor recebido (R$)',
    payer: 'Quem pagou',
    payerDocument: 'CPF ou CNPJ de quem pagou (opcional)',
    description: 'Referente a',
    descriptionPlaceholder: 'ex.: pintura da sala',
    paymentMethod: 'Forma de pagamento',
    methods: { '': 'Não informar', dinheiro: 'Dinheiro', Pix: 'Pix', 'cartão': 'Cartão', 'transferência': 'Transferência' },
    receiver: 'Quem recebeu (assina o recibo)',
    receiverDocument: 'CPF ou CNPJ de quem recebeu (opcional)',
    city: 'Cidade (opcional)',
    date: 'Data',
    submit: 'Gerar recibo',
    download: 'Baixar PDF',
    errors: {
      amount: 'Digite um valor maior que zero, com até duas casas decimais.',
      required: 'Preencha quem pagou, a que se refere e quem recebeu.',
      document: 'Confira o CPF ou CNPJ: os números não são válidos.',
      date: 'Escolha a data.',
      characters: 'O PDF não aceita emoji nem letras de outros alfabetos. Tire esses símbolos e tente de novo.',
      unknown: 'Não foi possível gerar o PDF.',
    },
    hint: 'Gerado no seu navegador: os dados não são enviados nem salvos. O recibo comprova o pagamento, mas não substitui a nota fiscal.',
  },
  en: {
    heading: 'Receipt generator',
    amount: 'Amount received (R$)',
    payer: 'Who paid',
    payerDocument: "Payer's CPF or CNPJ (optional)",
    description: 'Payment for',
    descriptionPlaceholder: 'e.g. pintura da sala',
    paymentMethod: 'Payment method',
    methods: { '': 'Leave out', dinheiro: 'Cash', Pix: 'Pix', 'cartão': 'Card', 'transferência': 'Bank transfer' },
    receiver: 'Who received (signs the receipt)',
    receiverDocument: "Receiver's CPF or CNPJ (optional)",
    city: 'City (optional)',
    date: 'Date',
    submit: 'Create receipt',
    download: 'Download PDF',
    errors: {
      amount: 'Enter an amount above zero, with up to two decimal places.',
      required: 'Fill in who paid, what it is for and who received.',
      document: 'Check the CPF or CNPJ: the numbers are not valid.',
      date: 'Choose the date.',
      characters: 'The PDF does not support emoji or letters from other alphabets. Remove those symbols and try again.',
      unknown: 'Could not create the PDF.',
    },
    hint: 'Created in your browser: the data is not sent or saved. This is a Brazilian receipt, written in Portuguese. It proves the payment but does not replace an invoice (nota fiscal).',
  },
};

type ErrorCode = keyof (typeof TEXT)['pt']['errors'];

function today(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/** Vazio é permitido; `null` quer dizer inválido. */
function readDocument(raw: string): string | null {
  if (!raw.trim()) return '';
  const result = validateCpfOrCnpj(raw);
  return result.valid ? result.formatted : null;
}

export function ReceiptForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [fields, setFields] = useState({
    amount: '', payer: '', payerDocument: '', description: '', paymentMethod: '', receiver: '', receiverDocument: '', city: '',
    date: today(),
  });
  const [result, setResult] = useState<{ receipt: ReceiptText; blob: Blob } | null>(null);
  const [error, setError] = useState<ErrorCode | null>(null);

  function change(field: keyof typeof fields, value: string) {
    setFields({ ...fields, [field]: value });
    // O PDF antigo não corresponderia mais ao que está na tela.
    setResult(null);
    setError(null);
  }

  function fail(code: ErrorCode) {
    setResult(null);
    setError(code);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const amount = parseNumberInput(fields.amount);
    const [payer, description, receiver] = [fields.payer, fields.description, fields.receiver].map((text) => text.trim());
    if (!(amount > 0) || amount > MAX_RECEIPT_AMOUNT || Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-4) return fail('amount');
    if (!payer || !description || !receiver) return fail('required');
    const payerDocument = readDocument(fields.payerDocument);
    const receiverDocument = readDocument(fields.receiverDocument);
    if (payerDocument === null || receiverDocument === null) return fail('document');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.date)) return fail('date');
    try {
      const receipt = buildReceipt({
        amount, payer, payerDocument, description, receiver, receiverDocument,
        paymentMethod: fields.paymentMethod, city: fields.city.trim(), date: fields.date,
      });
      setResult({ receipt, blob: await createReceiptPdf(receipt) });
      setError(null);
    } catch (caught) {
      fail(caught instanceof UnsupportedCharacterError ? 'characters' : 'unknown');
    }
  }

  const field = (name: keyof typeof fields, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`receipt-${name}`}>{t[name]}</label>
      <input id={`receipt-${name}`} type="text" maxLength={120} value={fields[name]} onChange={(event) => change(name, event.target.value)} {...props} />
    </div>
  );

  return (
    <section className="local-tool-form">
      <h3>{t.heading}</h3>
      <form onSubmit={handleSubmit} noValidate>
        <div className="local-tool-row">
          {field('amount', { inputMode: 'decimal', placeholder: '1.250,50' })}
          {field('date', { type: 'date' })}
        </div>
        {field('payer')}
        {field('payerDocument', { inputMode: 'numeric' })}
        {field('description', { placeholder: t.descriptionPlaceholder, maxLength: 500 })}
        <label htmlFor="receipt-method">{t.paymentMethod}</label>
        <select id="receipt-method" value={fields.paymentMethod} onChange={(event) => change('paymentMethod', event.target.value)}>
          {Object.entries(t.methods).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        {field('receiver')}
        {field('receiverDocument', { inputMode: 'numeric' })}
        {field('city')}
        <div className="local-tool-actions">
          <button type="submit">{t.submit}</button>
        </div>
      </form>

      {error && <p className="error" role="alert">{t.errors[error]}</p>}

      {result && (
        <div className="result" aria-live="polite">
          <p><strong>{result.receipt.amount}</strong></p>
          <p>{result.receipt.body}</p>
          <p>{result.receipt.placeAndDate}</p>
          <div className="local-tool-actions">
            <button type="button" onClick={() => downloadBlob(result.blob, 'recibo.pdf')}>{t.download}</button>
          </div>
        </div>
      )}
      <p className="hint">{t.hint}</p>
    </section>
  );
}
