import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFile, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Logger } from '@nestjs/common';
import { sendInput } from '../../common/process/send-input.js';

const TIMEOUT_MS = 30_000;
const DPI = 150;

const logger = new Logger('renderPdfPageToPng');

/**
 * Renderiza uma página de PDF como PNG via `pdftoppm` (poppler-utils —
 * ADR-010). Diferente do Tesseract, pdftoppm não escreve em stdout: só
 * aceita um caminho de arquivo real como prefixo de saída. O nome é gerado
 * com randomUUID() (nunca a partir de entrada do usuário) e sempre apagado
 * no fim, mesmo em caso de erro.
 */
export async function renderPdfPageToPng(pdfBuffer: Buffer, page: number): Promise<Buffer> {
  const outputPrefix = path.join(tmpdir(), `pdf-to-image-${randomUUID()}`);
  const outputPath = `${outputPrefix}.png`;

  try {
    await runPdftoppm(pdfBuffer, ['-png', '-singlefile', '-r', String(DPI), '-f', String(page), '-l', String(page), '-', outputPrefix]);
    return await readFile(outputPath);
  } finally {
    await unlink(outputPath).catch(() => {
      // Arquivo pode nunca ter sido criado (ex.: pdftoppm falhou antes) — ok ignorar.
    });
  }
}

function runPdftoppm(input: Buffer, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    // Argumentos são sempre esta lista fixa (nenhuma entrada do usuário vira
    // parte da linha de comando); a página é um número já validado antes de
    // chegar aqui. O PDF em si entra por stdin (SKILL.md §14/§71).
    const child = spawn('pdftoppm', args);

    const stderrChunks: Buffer[] = [];

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Conversão excedeu o tempo limite'));
    }, TIMEOUT_MS);

    child.stderr.on('data', (chunk: Buffer) => stderrChunks.push(chunk));

    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        const stderr = Buffer.concat(stderrChunks).toString('utf-8');
        logger.debug(`pdftoppm saiu com código ${code}: ${stderr}`);
        reject(new Error(`pdftoppm saiu com código ${code}: ${stderr}`));
        return;
      }
      resolve();
    });

    sendInput(child, input);
  });
}
