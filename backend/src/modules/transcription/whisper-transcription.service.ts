import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFile, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { TranscriptionService } from './transcription.service.js';

const TIMEOUT_MS = 300_000;
const MAX_OUTPUT_BYTES = 5 * 1024 * 1024;

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_MODEL_PATH = path.resolve(currentDir, '../../../models/ggml-base.bin');

@Injectable()
export class WhisperTranscriptionService extends TranscriptionService {
  private readonly logger = new Logger(WhisperTranscriptionService.name);

  async transcribe(audioBuffer: Buffer, language = 'auto'): Promise<string> {
    try {
      return await runWhisperCli(audioBuffer, language);
    } catch (error) {
      // Detalhe técnico só no log interno; a API nunca expõe stderr ao cliente.
      this.logger.error('Falha ao transcrever áudio', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException(
        'Não foi possível transcrever este áudio. Verifique se o arquivo não está corrompido.',
      );
    }
  }

  async transcribeToSrt(audioBuffer: Buffer, language = 'auto'): Promise<string> {
    try {
      return await runWhisperCliSrt(audioBuffer, language);
    } catch (error) {
      this.logger.error('Falha ao gerar legenda', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException(
        'Não foi possível gerar a legenda deste áudio. Verifique se o arquivo não está corrompido.',
      );
    }
  }
}

/**
 * Roda `whisper-cli` (whisper.cpp — ADR-012). Diferente do Tesseract/FFmpeg,
 * `whisper-cli -f -` (stdin) não funciona (produz stdout vazio mesmo com
 * entrada válida, confirmado testando) — a entrada precisa ser um arquivo
 * real, nome aleatório em os.tmpdir(), sempre apagado no fim (mesmo padrão
 * do pdftoppm no ADR-010, mas para entrada em vez de saída).
 */
async function runWhisperCli(audioBuffer: Buffer, language: string): Promise<string> {
  const inputPath = path.join(tmpdir(), `whisper-input-${randomUUID()}`);
  await writeFile(inputPath, audioBuffer);

  try {
    const modelPath = process.env.WHISPER_MODEL_PATH ?? DEFAULT_MODEL_PATH;
    const text = await spawnWhisper(['-m', modelPath, '-f', inputPath, '-l', language, '-nt', '-np']);

    // whisper-cli sai com código 0 mesmo falhando ao ler um áudio corrompido
    // (mesma classe de bug do Ghostscript — ADR-011); a única forma
    // confiável de detectar essa falha é checar se a transcrição saiu vazia.
    if (!text.trim()) {
      throw new Error('whisper-cli produziu saída vazia (áudio corrompido ou ilegível)');
    }

    return text.trim();
  } finally {
    await unlink(inputPath).catch(() => {
      // Ignorar: arquivo pode já não existir se algo falhou antes de criá-lo.
    });
  }
}

/** `-osrt` escreve `<outputBase>.srt` em disco (não em stdout) — `-of`
 * define o nome base do arquivo de saída, sem extensão. Confirmado
 * testando: funciona sem `-nt`/`-np` afetarem esse arquivo. */
async function runWhisperCliSrt(audioBuffer: Buffer, language: string): Promise<string> {
  const jobId = randomUUID();
  const inputPath = path.join(tmpdir(), `whisper-input-${jobId}`);
  const outputBase = path.join(tmpdir(), `whisper-output-${jobId}`);
  const outputPath = `${outputBase}.srt`;
  await writeFile(inputPath, audioBuffer);

  try {
    const modelPath = process.env.WHISPER_MODEL_PATH ?? DEFAULT_MODEL_PATH;
    await spawnWhisper(['-m', modelPath, '-f', inputPath, '-l', language, '-osrt', '-of', outputBase, '-np']);

    const srt = await readFile(outputPath, 'utf-8').catch(() => '');
    if (!srt.trim()) {
      throw new Error('whisper-cli produziu legenda vazia (áudio corrompido ou ilegível)');
    }

    return srt.trim();
  } finally {
    await unlink(inputPath).catch(() => {});
    await unlink(outputPath).catch(() => {});
  }
}

function spawnWhisper(args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn('whisper-cli', args);

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let outputBytes = 0;

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Transcrição excedeu o tempo limite'));
    }, TIMEOUT_MS);

    child.stdout.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length;
      if (outputBytes > MAX_OUTPUT_BYTES) {
        child.kill('SIGKILL');
        reject(new Error('Saída da transcrição excedeu o limite esperado'));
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
        reject(new Error(`whisper-cli saiu com código ${code}: ${Buffer.concat(stderrChunks).toString('utf-8')}`));
        return;
      }
      resolve(Buffer.concat(stdoutChunks).toString('utf-8'));
    });
  });
}
