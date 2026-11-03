import { createReadStream } from 'node:fs';
import { NotFoundException, StreamableFile } from '@nestjs/common';
import type { HeavyJobRecord, HeavyJobStatus } from './heavy-job-store.service.js';

export interface EnqueuedJob {
  jobId: string;
}

export interface JobStatusResponse {
  status: HeavyJobStatus;
  message?: string;
  /** Aviso sobre o resultado, quando o processamento o define (ADR-093). */
  note?: string;
}

export interface TextJobStatusResponse extends JobStatusResponse {
  text?: string;
}

/** Resposta de `GET .../:jobId` — status simples, sem o resultado (que pode ser um arquivo grande). */
export function toJobStatusResponse(record: HeavyJobRecord | undefined): JobStatusResponse {
  if (!record) {
    throw new NotFoundException('Job não encontrado.');
  }
  return record.note ? { status: record.status, message: record.errorMessage, note: record.note } : { status: record.status, message: record.errorMessage };
}

/**
 * Resposta de `GET .../:jobId` para jobs cujo resultado é TEXTO (ex.: OCR,
 * ADR-020), não arquivo — o texto cabe inteiro aqui, sem endpoint `/result`
 * separado (diferente de toJobStatusResponse/streamJobResult).
 */
export function toTextJobStatusResponse(record: HeavyJobRecord | undefined): TextJobStatusResponse {
  if (!record) {
    throw new NotFoundException('Job não encontrado.');
  }
  return { status: record.status, text: record.text, message: record.errorMessage };
}

/** Resposta de `GET .../:jobId/result` — o arquivo em si, via stream (não Buffer: resultado pode chegar a ~300MB). */
export function streamJobResult(record: HeavyJobRecord | undefined): StreamableFile {
  if (!record || record.status !== 'completed' || !record.resultPath) {
    throw new NotFoundException('Resultado não encontrado (job não existe, ainda não terminou, ou já expirou).');
  }

  return new StreamableFile(createReadStream(record.resultPath), {
    type: record.contentType,
    disposition: `attachment; filename="${record.filename}"`,
  });
}
