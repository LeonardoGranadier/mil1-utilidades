import type { CallHandler, ExecutionContext } from '@nestjs/common';
import { HttpException, HttpStatus } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { lastValueFrom, of, Subject, throwError } from 'rxjs';
import { HeavyJobLimiterInterceptor } from './heavy-job-limiter.interceptor.js';

function reflectorReturning(isHeavy: boolean): Reflector {
  return { get: vi.fn().mockReturnValue(isHeavy) } as unknown as Reflector;
}

const context = { getHandler: () => ({}) } as unknown as ExecutionContext;

// Simula uma requisição "em andamento": o slot só é liberado quando finish() roda.
function pendingHandler(): { callHandler: CallHandler; finish: () => void } {
  const subject = new Subject<string>();
  return {
    callHandler: { handle: () => subject.asObservable() },
    finish: () => {
      subject.next('ok');
      subject.complete();
    },
  };
}

describe('HeavyJobLimiterInterceptor', () => {
  it('passes through endpoints without @HeavyJob(), sem contar para o limite', async () => {
    const interceptor = new HeavyJobLimiterInterceptor(reflectorReturning(false));

    const result = await lastValueFrom(interceptor.intercept(context, { handle: () => of('ok') }));

    expect(result).toBe('ok');
  });

  it('rejeita com 429 ao atingir o limite de concorrência, e libera a vaga quando um job termina', async () => {
    const interceptor = new HeavyJobLimiterInterceptor(reflectorReturning(true));

    // Padrão de HEAVY_JOB_CONCURRENCY (sem a env var setada no teste) é 3.
    const jobs = [pendingHandler(), pendingHandler(), pendingHandler()];
    for (const job of jobs) {
      interceptor.intercept(context, job.callHandler).subscribe();
    }

    let caught: unknown;
    try {
      interceptor.intercept(context, { handle: () => of('ok') });
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(HttpException);
    expect((caught as HttpException).getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);

    jobs[0]!.finish();

    // Liberou uma vaga: a próxima chamada não deve mais ser rejeitada.
    const freed = await lastValueFrom(interceptor.intercept(context, { handle: () => of('ok') }));
    expect(freed).toBe('ok');

    jobs[1]!.finish();
    jobs[2]!.finish();
  });

  it('libera a vaga mesmo quando o handler falha (erro no processo filho)', async () => {
    const interceptor = new HeavyJobLimiterInterceptor(reflectorReturning(true));
    const failing: CallHandler = {
      handle: () => throwError(() => new Error('processo filho falhou')),
    };

    await expect(lastValueFrom(interceptor.intercept(context, failing))).rejects.toThrow('processo filho falhou');

    // Não deve ter ficado preso ocupando a vaga.
    const freed = await lastValueFrom(interceptor.intercept(context, { handle: () => of('ok') }));
    expect(freed).toBe('ok');
  });
});
