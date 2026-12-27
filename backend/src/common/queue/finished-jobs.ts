import type { Logger } from '@nestjs/common';
import type { DefaultJobOptions, Queue } from 'bullmq';

/** O status e o resultado ficam no servidor, nunca no Redis. Depois que o job
 * termina, o registro da fila não serve mais para nada (ADR-134). */
export const DROP_WHEN_FINISHED = { removeOnComplete: true, removeOnFail: true } satisfies DefaultJobOptions;

/** Apaga os jobs terminados que ficaram de versões anteriores. Uma falha aqui
 * só vai para o log: não pode impedir a fila de funcionar. */
export async function dropFinishedJobs(queue: Pick<Queue, 'name' | 'clean'>, logger: Logger): Promise<void> {
  try {
    const removed = [...(await queue.clean(0, 0, 'completed')), ...(await queue.clean(0, 0, 'failed'))];
    if (removed.length > 0) logger.log(`${removed.length} registros antigos apagados (${queue.name})`);
  } catch (error) {
    logger.warn(`Limpeza da fila ${queue.name} falhou: ${error instanceof Error ? error.message : String(error)}`);
  }
}
