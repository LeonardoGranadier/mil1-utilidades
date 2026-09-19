import { CallHandler, ExecutionContext, HttpException, HttpStatus, Injectable, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { HEAVY_JOB_KEY } from '../decorators/heavy-job.decorator.js';

// Ponto de partida (SKILL.md §95): esta máquina de dev tem 4 núcleos e uma
// única transcrição do whisper-cli já usa 4 threads sozinha. Sem fila real
// (BullMQ/Redis são "conforme necessidade" — V0.5, SKILL.md §42), isto é só
// uma proteção própria contra auto-DoS: nega na hora em vez de deixar o
// processo competir por CPU indefinidamente.
const MAX_CONCURRENT_HEAVY_JOBS = Number(process.env.HEAVY_JOB_CONCURRENCY ?? 3);

/**
 * Limita quantos endpoints marcados com @HeavyJob() (ffmpeg, whisper-cli,
 * tesseract, gs) rodam ao mesmo tempo em todo o processo. Registrado como
 * APP_INTERCEPTOR (singleton único, SKILL.md §41) — endpoints sem @HeavyJob()
 * passam direto, sem overhead.
 */
@Injectable()
export class HeavyJobLimiterInterceptor implements NestInterceptor {
  private active = 0;

  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const isHeavy = this.reflector.get<boolean>(HEAVY_JOB_KEY, context.getHandler());
    if (!isHeavy) {
      return next.handle();
    }

    if (this.active >= MAX_CONCURRENT_HEAVY_JOBS) {
      throw new HttpException(
        'Servidor ocupado processando outras operações pesadas no momento. Tente novamente em instantes.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    this.active++;
    return next.handle().pipe(
      finalize(() => {
        this.active--;
      }),
    );
  }
}
