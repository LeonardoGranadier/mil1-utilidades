import { Logger } from '@nestjs/common';
import type { DocumentType } from '../../common/validators/detect-document-type.js';

/**
 * Converte documentos, planilhas e apresentações (.docx/.doc/.odt,
 * .xlsx/.xls/.ods, .pptx/.ppt/.odp) em PDF pelo Gotenberg (LibreOffice) —
 * ADR-085 e ADR-086.
 *
 * O Gotenberg roda como serviço separado, só na rede privada do Railway
 * (mesmo modelo do media-api, ADR-070): se um documento malicioso explorar o
 * LibreOffice, ele fica num contêiner sem banco, sem chaves e sem acesso de
 * saída (`--libreoffice-deny-*`). Este backend só fala com ele por HTTP com
 * autenticação básica.
 *
 * Mensagens de erro lançadas aqui são seguras para mostrar ao usuário
 * (viram o `error` do job); detalhes do Gotenberg vão só pro log.
 */

const logger = new Logger('convertDocumentToPdf');

// Gotenberg corta a conversão em 60s (`--api-timeout`); margem para a
// transferência do arquivo.
const TIMEOUT_MS = 90_000;
const MAX_OUTPUT_BYTES = 50 * 1024 * 1024;
const PDF_MAGIC = Buffer.from('%PDF-', 'ascii');

export const CONVERTER_UNAVAILABLE_MESSAGE = 'O conversor de documentos está indisponível no momento. Tente de novo em alguns minutos.';
const CONVERSION_FAILED_MESSAGE = 'Não foi possível converter o arquivo. Se ele estiver protegido por senha, remova a senha e tente de novo.';
// O LibreOffice não conseguiu abrir o arquivo (danificado, truncado ou num
// formato que ele não entende). O Gotenberg responde 500 com este texto — sem
// o tratamento, a pessoa leria "conversor indisponível, tente mais tarde" e
// mandaria o mesmo arquivo de novo.
const DAMAGED_FILE_MESSAGE =
  'Não foi possível converter o arquivo. Ele pode estar danificado: abra no programa original, salve de novo e tente outra vez.';
const LIBREOFFICE_FAILED_MARKER = 'LibreOffice failed to convert';

export interface ConvertOptions {
  /** Só para planilhas: página deitada, cabem mais colunas. Apresentações
   * não recebem — o slide já tem o próprio formato e seria deformado. */
  landscape?: boolean;
}

interface GotenbergConfig {
  url: string;
  username: string;
  password: string;
}

export function getGotenbergConfig(): GotenbergConfig | null {
  const url = process.env.GOTENBERG_URL;
  const username = process.env.GOTENBERG_USERNAME;
  const password = process.env.GOTENBERG_PASSWORD;
  if (!url || !username || !password) return null;
  return { url: url.replace(/\/+$/, ''), username, password };
}

export async function convertDocumentToPdf(input: Buffer, type: DocumentType, options: ConvertOptions = {}): Promise<Buffer> {
  const config = getGotenbergConfig();
  if (!config) {
    logger.error('GOTENBERG_URL/GOTENBERG_USERNAME/GOTENBERG_PASSWORD não configuradas.');
    throw new Error(CONVERTER_UNAVAILABLE_MESSAGE);
  }

  // O LibreOffice escolhe o filtro de importação pela extensão — por isso o
  // nome é montado a partir do tipo *detectado pelo conteúdo*, nunca a partir
  // do nome que o usuário enviou.
  const form = new FormData();
  form.append('files', new Blob([new Uint8Array(input)]), `documento.${type}`);
  // `singlePageSheets` (cada aba numa página) NÃO é usado de propósito: ele
  // inclui também as abas ocultas, que costumam guardar dados que a pessoa
  // não quer no PDF (ADR-086, conferido com um .xlsx real).
  if (options.landscape) form.append('landscape', 'true');

  let response: Response;
  try {
    response = await fetch(`${config.url}/forms/libreoffice/convert`, {
      method: 'POST',
      body: form,
      headers: { Authorization: `Basic ${Buffer.from(`${config.username}:${config.password}`).toString('base64')}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    logger.error('Falha ao conectar ao Gotenberg', error instanceof Error ? error.message : String(error));
    throw new Error(CONVERTER_UNAVAILABLE_MESSAGE);
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    logger.error(`Gotenberg respondeu ${response.status}: ${detail.slice(0, 500)}`);
    // 4xx = o arquivo não pôde ser lido (senha, por exemplo).
    // 500 com o aviso do LibreOffice = arquivo danificado.
    // 401/403 e os demais 5xx = problema nosso/do serviço, não do arquivo.
    if (response.status === 500 && detail.includes(LIBREOFFICE_FAILED_MARKER)) throw new Error(DAMAGED_FILE_MESSAGE);
    const documentProblem = response.status >= 400 && response.status < 500 && response.status !== 401 && response.status !== 403;
    throw new Error(documentProblem ? CONVERSION_FAILED_MESSAGE : CONVERTER_UNAVAILABLE_MESSAGE);
  }

  const declaredLength = Number(response.headers.get('content-length'));
  if (declaredLength > MAX_OUTPUT_BYTES) {
    logger.error(`PDF do Gotenberg grande demais (${declaredLength} bytes)`);
    throw new Error(CONVERSION_FAILED_MESSAGE);
  }

  const output = Buffer.from(await response.arrayBuffer());
  if (output.length > MAX_OUTPUT_BYTES || !output.subarray(0, PDF_MAGIC.length).equals(PDF_MAGIC)) {
    logger.error(`Resposta do Gotenberg não é um PDF válido (${output.length} bytes)`);
    throw new Error(CONVERSION_FAILED_MESSAGE);
  }
  return output;
}
