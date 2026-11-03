import { Logger } from '@nestjs/common';

/**
 * PDF → Word (.docx) pelo serviço `mil1-pdf-para-word` (ADR-093): pdf2docx
 * para PDF com texto e OCR (Tesseract) para PDF escaneado.
 *
 * O serviço roda à parte, só na rede privada do Railway, como o Gotenberg
 * (ADR-085): ele usa o PyMuPDF (AGPL-3.0), e o código dele é público em
 * https://github.com/LeonardoGranadier/mil1-pdf-para-word. Este backend só
 * fala com ele por HTTP com autenticação básica.
 *
 * Mensagens lançadas aqui viram o `error` do job e são seguras para mostrar
 * ao usuário; detalhes do serviço vão só para o log.
 */

const logger = new Logger('convertPdfToWord');

// O serviço corta a conversão em 180 s (CONVERT_TIMEOUT_SECONDS); margem
// para a transferência.
const TIMEOUT_MS = 200_000;
const MAX_OUTPUT_BYTES = 50 * 1024 * 1024;
const ZIP_MAGIC = Buffer.from([0x50, 0x4b, 0x03, 0x04]);

export const PDF_TO_WORD_UNAVAILABLE_MESSAGE = 'O conversor de PDF para Word está indisponível no momento. Tente de novo em alguns minutos.';
const CONVERSION_FAILED_MESSAGE = 'Não foi possível converter este PDF.';

export const OCR_NOTE =
  'Este PDF é escaneado (as páginas são imagens). O texto foi reconhecido por OCR: o Word tem só o texto, sem tabelas, imagens nem formatação. Confira nomes e números.';

// Códigos do serviço cuja mensagem (em português) é sobre o arquivo e pode
// ir para o usuário. Qualquer outro código cai na mensagem genérica.
const USER_FACING_CODES = new Set(['not_pdf', 'too_large', 'encrypted', 'damaged', 'too_many_pages', 'too_many_pages_ocr', 'empty', 'timeout']);

interface PdfToWordConfig {
  url: string;
  username: string;
  password: string;
}

export interface PdfToWordResult {
  buffer: Buffer;
  mode: 'layout' | 'ocr';
}

export function getPdfToWordConfig(): PdfToWordConfig | null {
  const url = process.env.PDF_TO_WORD_URL;
  const username = process.env.PDF_TO_WORD_USERNAME;
  const password = process.env.PDF_TO_WORD_PASSWORD;
  if (!url || !username || !password) return null;
  return { url: url.replace(/\/+$/, ''), username, password };
}

export async function convertPdfToWord(input: Buffer): Promise<PdfToWordResult> {
  const config = getPdfToWordConfig();
  if (!config) {
    logger.error('PDF_TO_WORD_URL/PDF_TO_WORD_USERNAME/PDF_TO_WORD_PASSWORD não configuradas.');
    throw new Error(PDF_TO_WORD_UNAVAILABLE_MESSAGE);
  }

  const form = new FormData();
  form.append('file', new Blob([new Uint8Array(input)], { type: 'application/pdf' }), 'documento.pdf');

  let response: Response;
  try {
    response = await fetch(`${config.url}/convert`, {
      method: 'POST',
      body: form,
      headers: { Authorization: `Basic ${Buffer.from(`${config.username}:${config.password}`).toString('base64')}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    logger.error('Falha ao conectar ao conversor PDF → Word', error instanceof Error ? error.message : String(error));
    throw new Error(PDF_TO_WORD_UNAVAILABLE_MESSAGE);
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    logger.error(`Conversor PDF → Word respondeu ${response.status}: ${detail.slice(0, 500)}`);
    if (response.status === 401 || response.status === 403 || response.status >= 500) {
      throw new Error(PDF_TO_WORD_UNAVAILABLE_MESSAGE);
    }
    throw new Error(userMessage(detail));
  }

  const declaredLength = Number(response.headers.get('content-length'));
  if (declaredLength > MAX_OUTPUT_BYTES) {
    logger.error(`Word do conversor grande demais (${declaredLength} bytes)`);
    throw new Error(CONVERSION_FAILED_MESSAGE);
  }

  const output = Buffer.from(await response.arrayBuffer());
  if (output.length > MAX_OUTPUT_BYTES || !output.subarray(0, ZIP_MAGIC.length).equals(ZIP_MAGIC)) {
    logger.error(`Resposta do conversor não é um .docx válido (${output.length} bytes)`);
    throw new Error(CONVERSION_FAILED_MESSAGE);
  }

  return { buffer: output, mode: response.headers.get('x-conversion-mode') === 'ocr' ? 'ocr' : 'layout' };
}

function userMessage(detail: string): string {
  try {
    const body = JSON.parse(detail) as { code?: unknown; message?: unknown };
    if (typeof body.code === 'string' && USER_FACING_CODES.has(body.code) && typeof body.message === 'string' && body.message) {
      return body.message;
    }
  } catch {
    // Corpo não é JSON: cai na mensagem genérica.
  }
  return CONVERSION_FAILED_MESSAGE;
}
