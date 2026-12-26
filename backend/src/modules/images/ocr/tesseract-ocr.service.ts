import { spawn } from 'node:child_process';
import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { OcrService } from './ocr.service.js';
import { sendInput } from '../../../common/process/send-input.js';

const TIMEOUT_MS = 30_000;
const MAX_OUTPUT_BYTES = 5 * 1024 * 1024;

@Injectable()
export class TesseractOcrService extends OcrService {
  private readonly logger = new Logger(TesseractOcrService.name);

  async extractText(imageBuffer: Buffer): Promise<string> {
    try {
      return await runTesseract(imageBuffer);
    } catch (error) {
      // Detalhe técnico só no log interno; a API nunca expõe stderr/stack ao cliente.
      this.logger.error('Falha ao executar OCR', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException('Não foi possível processar a imagem.');
    }
  }
}

function runTesseract(imageBuffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    // "stdin"/"stdout": a imagem entra por stdin, nunca por um caminho de
    // arquivo — não existe string vinda do usuário na linha de comando, então
    // não há como injetar nada no shell (SKILL.md §14/§71). Argumentos são
    // sempre esta lista fixa, nunca concatenados a partir de entrada externa.
    const child = spawn('tesseract', ['stdin', 'stdout', '-l', 'por+eng']);

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let outputBytes = 0;

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('OCR excedeu o tempo limite'));
    }, TIMEOUT_MS);

    child.stdout.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length;
      if (outputBytes > MAX_OUTPUT_BYTES) {
        child.kill('SIGKILL');
        reject(new Error('Saída do OCR excedeu o limite esperado'));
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
        reject(new Error(`tesseract saiu com código ${code}: ${Buffer.concat(stderrChunks).toString('utf-8')}`));
        return;
      }
      resolve(Buffer.concat(stdoutChunks).toString('utf-8').trim());
    });

    sendInput(child, imageBuffer);
  });
}
