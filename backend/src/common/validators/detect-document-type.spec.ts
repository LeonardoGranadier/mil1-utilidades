import { readFileSync } from 'node:fs';
import path from 'node:path';
import { detectDocumentType, familyOf, isPasswordProtectedOfficeFile } from './detect-document-type.js';

const fixture = (name: string) => readFileSync(path.join(__dirname, '../../../test/fixtures', name));

const OLE_MAGIC = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
const oleWith = (...streams: string[]) => Buffer.concat([OLE_MAGIC, Buffer.alloc(504), ...streams.map((name) => Buffer.from(name, 'utf16le'))]);

const odfZip = (mime: string) => {
  const header = Buffer.alloc(30);
  Buffer.from([0x50, 0x4b, 0x03, 0x04]).copy(header);
  header.writeUInt32LE(mime.length, 18); // tamanho do conteúdo (sem compressão)
  return Buffer.concat([header, Buffer.from('mimetype' + mime, 'ascii'), Buffer.from('PK')]);
};

describe('detectDocumentType (ADR-085/086)', () => {
  it.each([
    ['sample-document.docx', 'docx', 'text'],
    ['sample-document.odt', 'odt', 'text'],
    ['sample-document.doc', 'doc', 'text'],
    ['sample-spreadsheet.xlsx', 'xlsx', 'spreadsheet'],
    ['sample-spreadsheet.ods', 'ods', 'spreadsheet'],
    ['sample-spreadsheet.xls', 'xls', 'spreadsheet'],
    ['sample-presentation.pptx', 'pptx', 'presentation'],
    ['sample-presentation.odp', 'odp', 'presentation'],
    ['sample-presentation.ppt', 'ppt', 'presentation'],
  ] as const)('recognizes the real file %s as %s (%s)', (name, type, family) => {
    const detected = detectDocumentType(fixture(name));
    expect(detected).toBe(type);
    expect(familyOf(detected!)).toBe(family);
  });

  it('accepts only the exact ODF types, not variants, templates or drawings', () => {
    expect(detectDocumentType(odfZip('application/vnd.oasis.opendocument.text'))).toBe('odt');
    expect(detectDocumentType(odfZip('application/vnd.oasis.opendocument.spreadsheet'))).toBe('ods');
    expect(detectDocumentType(odfZip('application/vnd.oasis.opendocument.presentation'))).toBe('odp');
    for (const mime of [
      'application/vnd.oasis.opendocument.text-master',
      'application/vnd.oasis.opendocument.spreadsheet-template',
      'application/vnd.oasis.opendocument.graphics',
      'application/vnd.oasis.opendocument.text\0',
      'toString',
    ]) {
      expect(detectDocumentType(odfZip(mime))).toBeNull();
    }
  });

  it('prefers the main stream when an OLE file also carries an embedded one (Word with an Excel chart)', () => {
    expect(detectDocumentType(oleWith('Workbook', 'WordDocument'))).toBe('doc');
    expect(detectDocumentType(oleWith('Workbook', 'PowerPoint Document'))).toBe('ppt');
    expect(detectDocumentType(oleWith('Workbook'))).toBe('xls');
  });

  it('does not accept the Excel 5/95 "Book" stream', () => {
    expect(detectDocumentType(oleWith('Book'))).toBeNull();
  });

  it('rejects a PDF, plain text, an empty buffer and a bare ZIP/OLE header', () => {
    expect(detectDocumentType(Buffer.from('%PDF-1.7 ...'))).toBeNull();
    expect(detectDocumentType(Buffer.from('word/document.xml'))).toBeNull();
    expect(detectDocumentType(Buffer.from('xl/workbook.xml'))).toBeNull();
    expect(detectDocumentType(Buffer.alloc(0))).toBeNull();
    expect(detectDocumentType(Buffer.from([0x50, 0x4b, 0x03, 0x04]))).toBeNull();
    expect(detectDocumentType(OLE_MAGIC)).toBeNull();
  });

  it.each(['sample-document-protected.docx', 'sample-spreadsheet-protected.xlsx'])(
    'does not accept the password-protected %s (encrypted OLE wrapper), but recognizes it as such',
    (name) => {
      const file = fixture(name);
      expect(detectDocumentType(file)).toBeNull();
      expect(isPasswordProtectedOfficeFile(file)).toBe(true);
    },
  );

  it('does not flag regular files as password-protected', () => {
    for (const name of [
      'sample-document.docx',
      'sample-document.doc',
      'sample-document.odt',
      'sample-spreadsheet.xls',
      'sample-spreadsheet.xlsx',
      'sample-presentation.ppt',
    ]) {
      expect(isPasswordProtectedOfficeFile(fixture(name))).toBe(false);
    }
  });
});
