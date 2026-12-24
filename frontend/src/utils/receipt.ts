import extenso from 'extenso';
import { formatReais } from './formatReais';

export interface ReceiptData {
  /** Em reais, já validado. */
  amount: number;
  payer: string;
  payerDocument: string;
  description: string;
  paymentMethod: string;
  receiver: string;
  receiverDocument: string;
  city: string;
  /** "AAAA-MM-DD", como sai do campo de data. */
  date: string;
}

export interface ReceiptText {
  amount: string;
  body: string;
  placeAndDate: string;
  receiver: string;
  receiverDocument: string;
}

export const MAX_RECEIPT_AMOUNT = 999_999_999.99;

const documentLabel = (value: string) => (value.replace(/\D/g, '').length === 14 ? 'CNPJ' : 'CPF');

/** O recibo é um documento brasileiro: sai em português nos dois idiomas do site. */
export function buildReceipt(data: ReceiptData): ReceiptText {
  const inWords = extenso(data.amount.toFixed(2), { mode: 'currency', currency: { code: 'BRL' } });
  const payerDocument = data.payerDocument ? `, ${documentLabel(data.payerDocument)} ${data.payerDocument}` : '';
  const method = data.paymentMethod ? `, pago por ${data.paymentMethod}` : '';
  const [year, month, day] = data.date.split('-').map(Number);
  const longDate = new Date(year, month - 1, day).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  return {
    amount: formatReais(data.amount),
    body:
      `Recebi de ${data.payer}${payerDocument}, a quantia de ${formatReais(data.amount)} (${inWords})${method}, ` +
      `referente a ${data.description}, dando plena quitação do valor recebido.`,
    placeAndDate: data.city ? `${data.city}, ${longDate}` : longDate,
    receiver: data.receiver,
    receiverDocument: data.receiverDocument ? `${documentLabel(data.receiverDocument)} ${data.receiverDocument}` : '',
  };
}

/** Quebra o texto em linhas de até `maxWidth`, partindo palavra que não cabe sozinha. */
export function wrapText(text: string, maxWidth: number, widthOf: (text: string) => number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (widthOf(candidate) <= maxWidth) {
      line = candidate;
      continue;
    }
    if (line) lines.push(line);
    line = '';
    for (const char of word) {
      if (line && widthOf(line + char) > maxWidth) {
        lines.push(line);
        line = '';
      }
      line += char;
    }
  }
  return line ? [...lines, line] : lines;
}
