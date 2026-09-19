import { SetMetadata } from '@nestjs/common';

export const HEAVY_JOB_KEY = 'isHeavyJob';

/**
 * Marca um endpoint que dispara um processo filho pesado (ffmpeg, whisper-cli,
 * tesseract, gs) para o HeavyJobLimiterInterceptor limitar quantos rodam ao
 * mesmo tempo (SKILL.md §41 — revisão de CPU/memória/concorrência antes de
 * produção).
 */
export const HeavyJob = () => SetMetadata(HEAVY_JOB_KEY, true);
