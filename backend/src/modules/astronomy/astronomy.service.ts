import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { TtlCache } from '../../common/ttl-cache.js';
import { fetchExternalJson } from '../utilities/external-api.client.js';
import { type Asteroid, type CloseApproaches, toAsteroids } from './asteroids.parser.js';

const CACHE_MS = 6 * 3_600_000;
/** 0,05 unidade astronômica: 7,5 milhões de km, umas 19 vezes a distância da Lua. */
const URL =
  'https://ssd-api.jpl.nasa.gov/cad.api?date-min=now&date-max=%2B30&dist-max=0.05&diameter=true&fullname=true&sort=date';

/** Asteroides que passam perto da Terra nos próximos 30 dias (ADR-128). Passa
 * pelo backend porque a NASA não libera CORS e pede uma chamada por vez. */
@Injectable()
export class AstronomyService {
  private readonly logger = new Logger(AstronomyService.name);
  private readonly cache = new TtlCache(1);

  getAsteroids(): Promise<Asteroid[]> {
    return this.cache.get('asteroids', CACHE_MS, async () => {
      const raw = await fetchExternalJson<CloseApproaches>(URL, 'Dados de asteroides não encontrados.');
      try {
        return toAsteroids(raw);
      } catch (error) {
        this.logger.error('Resposta inesperada da NASA', error instanceof Error ? error.message : String(error));
        throw new BadGatewayException('Serviço externo indisponível no momento. Tente novamente em instantes.');
      }
    });
  }
}
