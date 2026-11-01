// Detecta documentos de texto (Word/ODF) pelo conteúdo real, não pela
// extensão nem pelo Content-Type declarado (SKILL.md §68) — ADR-085.
//
// .docx e .odt são ZIP; .doc é OLE (Compound File). Os mesmos contêineres
// guardam planilhas e apresentações (.xlsx/.ods/.xls/.ppt), então a assinatura
// do contêiner não basta: confere a parte que só documento de texto tem.

export type DocumentType = 'docx' | 'odt' | 'doc';

const ZIP_MAGIC = Buffer.from([0x50, 0x4b, 0x03, 0x04]); // "PK\x03\x04"
const OLE_MAGIC = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);

// .docx: o documento principal mora em "word/document.xml". Nomes de
// arquivo ficam em texto puro nos cabeçalhos do ZIP (não comprimidos).
const DOCX_MAIN_PART = Buffer.from('word/document.xml', 'ascii');

// .odt: a especificação ODF exige que o primeiro item do ZIP seja
// "mimetype", sem compressão — o tipo aparece literalmente logo depois
// do cabeçalho local (30 bytes + nome de 8 bytes = offset 38).
const ODF_MIMETYPE_NAME = Buffer.from('mimetype', 'ascii');
const ODT_MIMETYPE = Buffer.from('application/vnd.oasis.opendocument.text', 'ascii');

// .doc: o fluxo principal de um documento do Word se chama "WordDocument"
// (nome em UTF-16LE no diretório do OLE). Planilha .xls tem "Workbook",
// apresentação .ppt tem "PowerPoint Document".
const DOC_STREAM_NAME = Buffer.from('WordDocument', 'utf16le');

// .docx/.xlsx com senha deixam de ser ZIP: o Office embrulha o pacote
// criptografado num OLE com o fluxo "EncryptedPackage" (ECMA-376 §2.3.4).
const ENCRYPTED_PACKAGE_STREAM = Buffer.from('EncryptedPackage', 'utf16le');

function startsWith(buffer: Buffer, magic: Buffer, offset = 0): boolean {
  return buffer.length >= offset + magic.length && buffer.subarray(offset, offset + magic.length).equals(magic);
}

export function detectDocumentType(buffer: Buffer): DocumentType | null {
  if (startsWith(buffer, ZIP_MAGIC)) {
    if (startsWith(buffer, ODF_MIMETYPE_NAME, 30)) {
      // O cabeçalho local do ZIP guarda o tamanho do conteúdo no offset 18
      // (o "mimetype" é gravado sem compressão). Compara o conteúdo inteiro:
      // aceita só ".text" exato — não "...text-master", "...text-web" nem
      // planilha (".spreadsheet").
      const size = buffer.length >= 22 ? buffer.readUInt32LE(18) : 0;
      const mimetype = buffer.subarray(38, 38 + size);
      return size === ODT_MIMETYPE.length && mimetype.equals(ODT_MIMETYPE) ? 'odt' : null;
    }
    return buffer.includes(DOCX_MAIN_PART) ? 'docx' : null;
  }
  if (startsWith(buffer, OLE_MAGIC)) {
    return buffer.includes(DOC_STREAM_NAME) ? 'doc' : null;
  }
  return null;
}

/** Documento do Office protegido por senha (formato novo, criptografia
 * ECMA-376) — não dá pra converter sem a senha, e a mensagem genérica de
 * "arquivo não reconhecido" confundiria quem mandou um documento legítimo. */
export function isPasswordProtectedOfficeFile(buffer: Buffer): boolean {
  return startsWith(buffer, OLE_MAGIC) && buffer.includes(ENCRYPTED_PACKAGE_STREAM);
}
