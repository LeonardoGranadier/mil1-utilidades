import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { DocumentFamily } from './detect-document-type.js';
import { DocumentSignatureValidator } from './document-signature.validator.js';

const file = (name: string) => ({ buffer: readFileSync(path.join(__dirname, '../../../test/fixtures', name)) }) as Express.Multer.File;
const validator = (family: DocumentFamily) => new DocumentSignatureValidator({ family });

describe('DocumentSignatureValidator (ADR-085/086)', () => {
  it.each([
    ['text', 'sample-document.docx'],
    ['spreadsheet', 'sample-spreadsheet.xlsx'],
    ['presentation', 'sample-presentation.pptx'],
  ] as const)('accepts a real file of its own family (%s)', (family, name) => {
    expect(validator(family).isValid(file(name))).toBe(true);
  });

  it('accepts each tool only its own family, with that tool’s message', () => {
    expect(validator('text').isValid(file('sample-spreadsheet.xlsx'))).toBe(false);
    expect(validator('spreadsheet').isValid(file('sample-document.docx'))).toBe(false);
    expect(validator('spreadsheet').isValid(file('sample-presentation.ppt'))).toBe(false);
    expect(validator('presentation').isValid(file('sample-spreadsheet.ods'))).toBe(false);
    expect(validator('text').buildErrorMessage(file('sample-spreadsheet.xlsx'))).toMatch(/documento do Word/);
    expect(validator('spreadsheet').buildErrorMessage(file('sample-document.docx'))).toMatch(/planilha do Excel/);
    expect(validator('presentation').buildErrorMessage(file('sample-spreadsheet.ods'))).toMatch(/apresentação do PowerPoint/);
  });

  it('explains a password-protected file in the words of each tool', () => {
    expect(validator('spreadsheet').buildErrorMessage(file('sample-spreadsheet-protected.xlsx'))).toMatch(/planilha está protegida.*Excel/);
    expect(validator('text').buildErrorMessage(file('sample-document-protected.docx'))).toMatch(/documento está protegido.*Word/);
  });

  it('rejects a missing file', () => {
    expect(validator('text').isValid(undefined)).toBe(false);
  });
});
