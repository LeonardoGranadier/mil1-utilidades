import { readFileSync } from 'node:fs';
import path from 'node:path';
import { detectDocumentType, isPasswordProtectedOfficeFile } from './detect-document-type.js';

const fixture = (name: string) => readFileSync(path.join(__dirname, '../../../test/fixtures', name));

describe('detectDocumentType (ADR-085)', () => {
  it('recognizes a real .docx', () => {
    expect(detectDocumentType(fixture('sample-document.docx'))).toBe('docx');
  });

  it('recognizes a real .odt (produced by LibreOffice)', () => {
    expect(detectDocumentType(fixture('sample-document.odt'))).toBe('odt');
  });

  it('recognizes a real .doc (produced by LibreOffice)', () => {
    expect(detectDocumentType(fixture('sample-document.doc'))).toBe('doc');
  });

  it('rejects a real .xlsx — same ZIP container, but a spreadsheet', () => {
    expect(detectDocumentType(fixture('sample-spreadsheet.xlsx'))).toBeNull();
  });

  it('rejects a real .xls — same OLE container, but a spreadsheet', () => {
    expect(detectDocumentType(fixture('sample-spreadsheet.xls'))).toBeNull();
  });

  it('rejects an ODF spreadsheet and ODF text variants other than plain text', () => {
    const odfZip = (mime: string) => {
      const header = Buffer.alloc(30);
      Buffer.from([0x50, 0x4b, 0x03, 0x04]).copy(header);
      header.writeUInt32LE(mime.length, 18); // tamanho do conteúdo (sem compressão)
      return Buffer.concat([header, Buffer.from('mimetype' + mime, 'ascii'), Buffer.from('PK')]);
    };
    expect(detectDocumentType(odfZip('application/vnd.oasis.opendocument.text'))).toBe('odt');
    expect(detectDocumentType(odfZip('application/vnd.oasis.opendocument.spreadsheet'))).toBeNull();
    expect(detectDocumentType(odfZip('application/vnd.oasis.opendocument.text-master'))).toBeNull();
  });

  it('rejects a PDF, plain text, an empty buffer and a bare ZIP/OLE header', () => {
    expect(detectDocumentType(Buffer.from('%PDF-1.7 ...'))).toBeNull();
    expect(detectDocumentType(Buffer.from('word/document.xml'))).toBeNull();
    expect(detectDocumentType(Buffer.alloc(0))).toBeNull();
    expect(detectDocumentType(Buffer.from([0x50, 0x4b, 0x03, 0x04]))).toBeNull();
    expect(detectDocumentType(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]))).toBeNull();
  });

  it('does not accept a password-protected .docx (encrypted OLE wrapper), but recognizes it as such', () => {
    const protectedDocx = fixture('sample-document-protected.docx');
    expect(detectDocumentType(protectedDocx)).toBeNull();
    expect(isPasswordProtectedOfficeFile(protectedDocx)).toBe(true);
  });

  it('does not flag regular documents or spreadsheets as password-protected', () => {
    for (const name of ['sample-document.docx', 'sample-document.doc', 'sample-document.odt', 'sample-spreadsheet.xls']) {
      expect(isPasswordProtectedOfficeFile(fixture(name))).toBe(false);
    }
  });
});
