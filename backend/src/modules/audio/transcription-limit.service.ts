import { createHash } from 'node:crypto';
import { BadRequestException, HttpException, HttpStatus, Injectable, Logger, type OnModuleDestroy } from '@nestjs/common';
import { Redis } from 'ioredis';
import { redisConnectionOptions } from '../../common/queue/redis-connection.js';
import { measureAudioSeconds } from './measure-audio.js';

const HOUR_SECONDS = 3600;
const DAY_SECONDS = 24 * HOUR_SECONDS;
export const MAX_MINUTES_PER_FILE = 60;

/**
 * Limites da transcrição e da legenda, que em produção usam uma API paga por
 * minuto de áudio (ADR-126): pedidos por visitante por hora e minutos por dia
 * no site todo. Contadores no Redis: valem depois de reiniciar o servidor.
 * Redis fora do ar recusa o pedido, em vez de liberar sem contar.
 */
@Injectable()
export class TranscriptionLimitService implements OnModuleDestroy {
  private readonly logger = new Logger(TranscriptionLimitService.name);
  private readonly redis = new Redis({ ...redisConnectionOptions(), maxRetriesPerRequest: 2, lazyConnect: true });
  private readonly perHour = positive(process.env.TRANSCRIPTION_MAX_PER_HOUR, 5);
  private readonly minutesPerDay = positive(process.env.TRANSCRIPTION_MAX_MINUTES_PER_DAY, 300);

  constructor() {
    this.redis.on('error', (error: Error) => this.logger.warn(`Redis indisponível: ${error.message}`));
  }

  onModuleDestroy(): void {
    this.redis.disconnect();
  }

  /** Reserva o uso ou recusa com uma mensagem para o visitante. */
  async reserve(ip: string, audio: Buffer): Promise<void> {
    // Só um resumo do endereço, e por uma hora.
    const visitorKey = `limit:transcription:visitor:${createHash('sha256').update(ip).digest('hex').slice(0, 32)}`;
    if ((await this.add(visitorKey, 1, HOUR_SECONDS)) > this.perHour) {
      const minutes = Math.max(1, Math.ceil((await this.redis.ttl(visitorKey)) / 60));
      throw tooMany(`Você já usou as ${this.perHour} transcrições e legendas desta hora. Tente de novo em ${minutes} min.`);
    }

    try {
      await this.reserveMinutes(audio);
    } catch (error) {
      // Recusado: não gasta um pedido do visitante.
      await this.redis.decr(visitorKey);
      throw error;
    }
  }

  private async reserveMinutes(audio: Buffer): Promise<void> {
    const seconds = await measureAudioSeconds(audio).catch((error: unknown) => {
      this.logger.warn(`Duração não medida: ${error instanceof Error ? error.message : String(error)}`);
      throw new BadRequestException('Não foi possível ler este áudio. Verifique se o arquivo não está corrompido.');
    });
    if (seconds > MAX_MINUTES_PER_FILE * 60 + 1) {
      throw new BadRequestException(`O áudio passa de ${MAX_MINUTES_PER_FILE} minutos, o limite da transcrição. Corte em partes menores.`);
    }

    const day = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
    const dayKey = `limit:transcription:day:${day}`;
    const reserved = Math.ceil(seconds);
    if ((await this.add(dayKey, reserved, DAY_SECONDS)) > this.minutesPerDay * 60) {
      await this.redis.decrby(dayKey, reserved);
      this.logger.warn('Limite diário de transcrição atingido');
      throw tooMany('O limite diário de transcrições do site foi atingido. Tente de novo amanhã ou envie um áudio mais curto.');
    }
  }

  /** Soma e devolve o total; a validade conta a partir do primeiro uso. */
  private async add(key: string, amount: number, ttlSeconds: number): Promise<number> {
    await this.redis.set(key, 0, 'EX', ttlSeconds, 'NX');
    return this.redis.incrby(key, amount);
  }
}

function tooMany(message: string): HttpException {
  return new HttpException(message, HttpStatus.TOO_MANY_REQUESTS);
}

function positive(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return parsed > 0 ? parsed : fallback;
}
