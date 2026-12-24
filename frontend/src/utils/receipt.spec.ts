import { PDFDocument } from 'pdf-lib';
import { buildReceipt, wrapText, type ReceiptData } from './receipt';
import { createReceiptPdf, UnsupportedCharacterError } from './receiptPdf';

const DATA: ReceiptData = {
  amount: 1250.5, payer: 'João Conceição', payerDocument: '529.982.247-25', description: 'pintura da sala',
  paymentMethod: 'Pix', receiver: 'Ana Souza', receiverDocument: '11.222.333/0001-81', city: 'São Paulo', date: '2026-12-24',
};

describe('buildReceipt', () => {
  it('writes the full receipt, with the amount in words', () => {
    expect(buildReceipt(DATA)).toEqual({
      amount: 'R$ 1.250,50',
      body:
        'Recebi de João Conceição, CPF 529.982.247-25, a quantia de R$ 1.250,50 (mil duzentos e cinquenta reais e cinquenta centavos), ' +
        'pago por Pix, referente a pintura da sala, dando plena quitação do valor recebido.',
      placeAndDate: 'São Paulo, 24 de dezembro de 2026',
      receiver: 'Ana Souza',
      receiverDocument: 'CNPJ 11.222.333/0001-81',
    });
  });

  it('leaves out what was not filled in', () => {
    const receipt = buildReceipt({ ...DATA, payerDocument: '', paymentMethod: '', receiverDocument: '', city: '' });
    expect(receipt.body).toContain('Recebi de João Conceição, a quantia');
    expect(receipt.body).toContain('centavos), referente a');
    expect(receipt.placeAndDate).toBe('24 de dezembro de 2026');
    expect(receipt.receiverDocument).toBe('');
  });
});

describe('wrapText', () => {
  const width = (text: string) => text.length;
  it('wraps between words and splits a word that does not fit', () => {
    expect(wrapText('um dois três', 7, width)).toEqual(['um dois', 'três']);
    expect(wrapText('a abcdefgh', 3, width)).toEqual(['a', 'abc', 'def', 'gh']);
  });
});

describe('createReceiptPdf', () => {
  it('creates a one-page A4 PDF, even with very long text', async () => {
    const blob = await createReceiptPdf(buildReceipt({ ...DATA, description: 'serviço '.repeat(60) }));
    const doc = await PDFDocument.load(await blob.arrayBuffer());
    expect(doc.getPageCount()).toBe(1);
    expect(doc.getPage(0).getWidth()).toBeCloseTo(595.28);
  });
  it('refuses characters the PDF font does not have', async () => {
    await expect(createReceiptPdf(buildReceipt({ ...DATA, payer: 'Ana 🎨' }))).rejects.toThrow(UnsupportedCharacterError);
  });
});
