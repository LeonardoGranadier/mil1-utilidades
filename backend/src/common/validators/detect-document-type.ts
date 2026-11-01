// Detecta documentos do Office/ODF pelo conteúdo real, não pela extensão
// nem pelo Content-Type declarado (SKILL.md §68) — ADR-085 (texto) e
// ADR-086 (planilhas e apresentações).
//
// .docx/.xlsx/.pptx e .odt/.ods/.odp são ZIP; .doc/.xls/.ppt são OLE
// (Compound File). A assinatura do contêiner não basta: confere a parte que
// só aquele tipo tem.

export type DocumentType = 'docx' | 'odt' | 'doc' | 'xlsx' | 'ods' | 'xls' | 'pptx' | 'odp' | 'ppt';
export type DocumentFamily = 'text' | 'spreadsheet' | 'presentation';

const FAMILY: Record<DocumentType, DocumentFamily> = {
  docx: 'text',
  odt: 'text',
  doc: 'text',
  xlsx: 'spreadsheet',
  ods: 'spreadsheet',
  xls: 'spreadsheet',
  pptx: 'presentation',
  odp: 'presentation',
  ppt: 'presentation',
};

export function familyOf(type: DocumentType): DocumentFamily {
  return FAMILY[type];
}

const ZIP_MAGIC = Buffer.from([0x50, 0x4b, 0x03, 0x04]); // "PK\x03\x04"
const OLE_MAGIC = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);

// OOXML: a parte principal tem nome fixo por tipo. Nomes de arquivo ficam em
// texto puro nos cabeçalhos do ZIP (não comprimidos). Ordem importa: um
// documento com uma planilha embutida guarda a planilha *dentro* de outro
// ZIP (comprimido), mas por garantia o texto vence a apresentação, que vence
// a planilha — a mesma prioridade usada no OLE abaixo.
const OOXML_MAIN_PARTS: [Buffer, DocumentType][] = [
  [Buffer.from('word/document.xml', 'ascii'), 'docx'],
  [Buffer.from('ppt/presentation.xml', 'ascii'), 'pptx'],
  [Buffer.from('xl/workbook.xml', 'ascii'), 'xlsx'],
];

// ODF: a especificação exige que o primeiro item do ZIP seja "mimetype", sem
// compressão — o tipo aparece literalmente logo depois do cabeçalho local
// (30 bytes + nome de 8 bytes = offset 38). Só os tipos exatos: nada de
// "...text-master", "...text-web", "...spreadsheet-template" nem desenho.
const ODF_MIMETYPE_NAME = Buffer.from('mimetype', 'ascii');
const ODF_MIMETYPES: Record<string, DocumentType> = {
  'application/vnd.oasis.opendocument.text': 'odt',
  'application/vnd.oasis.opendocument.spreadsheet': 'ods',
  'application/vnd.oasis.opendocument.presentation': 'odp',
};

// OLE: o fluxo principal tem nome fixo (UTF-16LE no diretório do OLE).
// Documento do Word com gráfico do Excel embutido também contém "Workbook"
// (dentro do ObjectPool), por isso o fluxo do Word é conferido primeiro, e o
// do PowerPoint antes do da planilha. "Workbook" é o Excel 97 em diante; o
// "Book" do Excel 5/95 não é aceito.
const OLE_MAIN_STREAMS: [Buffer, DocumentType][] = [
  [Buffer.from('WordDocument', 'utf16le'), 'doc'],
  [Buffer.from('PowerPoint Document', 'utf16le'), 'ppt'],
  [Buffer.from('Workbook', 'utf16le'), 'xls'],
];

// .docx/.xlsx/.pptx com senha deixam de ser ZIP: o Office embrulha o pacote
// criptografado num OLE com o fluxo "EncryptedPackage" (ECMA-376 §2.3.4).
const ENCRYPTED_PACKAGE_STREAM = Buffer.from('EncryptedPackage', 'utf16le');

function startsWith(buffer: Buffer, magic: Buffer, offset = 0): boolean {
  return buffer.length >= offset + magic.length && buffer.subarray(offset, offset + magic.length).equals(magic);
}

export function detectDocumentType(buffer: Buffer): DocumentType | null {
  if (startsWith(buffer, ZIP_MAGIC)) {
    if (startsWith(buffer, ODF_MIMETYPE_NAME, 30)) {
      // O cabeçalho local do ZIP guarda o tamanho do conteúdo no offset 18
      // (o "mimetype" é gravado sem compressão). Compara o conteúdo inteiro.
      const size = buffer.length >= 22 ? buffer.readUInt32LE(18) : 0;
      const mimetype = buffer.subarray(38, 38 + size).toString('ascii');
      return Object.hasOwn(ODF_MIMETYPES, mimetype) ? ODF_MIMETYPES[mimetype] : null;
    }
    return OOXML_MAIN_PARTS.find(([part]) => buffer.includes(part))?.[1] ?? null;
  }
  if (startsWith(buffer, OLE_MAGIC)) {
    // Arquivo com senha também é OLE, mas não tem nenhum dos fluxos abaixo
    // em claro — fica `null` e recebe a mensagem específica no validador.
    return OLE_MAIN_STREAMS.find(([stream]) => buffer.includes(stream))?.[1] ?? null;
  }
  return null;
}

/** Arquivo do Office protegido por senha (formato novo, criptografia
 * ECMA-376) — não dá pra converter sem a senha, e a mensagem genérica de
 * "arquivo não reconhecido" confundiria quem mandou um arquivo legítimo. */
export function isPasswordProtectedOfficeFile(buffer: Buffer): boolean {
  return startsWith(buffer, OLE_MAGIC) && buffer.includes(ENCRYPTED_PACKAGE_STREAM);
}
