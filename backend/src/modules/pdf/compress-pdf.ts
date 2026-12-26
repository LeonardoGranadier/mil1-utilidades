import { spawn } from 'node:child_process';
import { Logger } from '@nestjs/common';
import { sendInput } from '../../common/process/send-input.js';

const TIMEOUT_MS = 30_000;
const MAX_OUTPUT_BYTES = 50 * 1024 * 1024;

const logger = new Logger('compressPdf');

export type PdfCompressionQuality = 'screen' | 'ebook' | 'printer';

/**
 * Comprime um PDF via Ghostscript (ADR-011). Diferente do pdftoppm, o `gs`
 * aceita stdin/stdout normalmente — mesmo padrão seguro do Tesseract:
 * argumentos fixos, entrada nunca vira parte da linha de comando.
 */
export function compressPdf(pdfBuffer: Buffer, quality: PdfCompressionQuality): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const child = spawn('gs', [
      '-sDEVICE=pdfwrite',
      '-dCompatibilityLevel=1.4',
      `-dPDFSETTINGS=/${quality}`,
      '-dNOPAUSE',
      '-dBATCH',
      '-dQUIET',
      '-sOutputFile=-',
      '-',
    ]);

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let outputBytes = 0;

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Compressão excedeu o tempo limite'));
    }, TIMEOUT_MS);

    child.stdout.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length;
      if (outputBytes > MAX_OUTPUT_BYTES) {
        child.kill('SIGKILL');
        reject(new Error('Saída da compressão excedeu o limite esperado'));
        return;
      }
      stdoutChunks.push(chunk);
    });
    child.stderr.on('data', (chunk: Buffer) => stderrChunks.push(chunk));

    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        const stderr = Buffer.concat(stderrChunks).toString('utf-8');
        logger.debug(`gs saiu com código ${code}: ${stderr}`);
        reject(new Error(`gs saiu com código ${code}: ${stderr}`));
        return;
      }
      resolve(Buffer.concat(stdoutChunks));
    });

    sendInput(child, pdfBuffer);
  });
}
