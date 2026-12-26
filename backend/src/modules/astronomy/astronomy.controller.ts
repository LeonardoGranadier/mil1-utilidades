import { Controller, Get } from '@nestjs/common';
import { AstronomyService } from './astronomy.service.js';

@Controller('astronomy')
export class AstronomyController {
  constructor(private readonly astronomyService: AstronomyService) {}

  @Get('asteroids')
  getAsteroids() {
    return this.astronomyService.getAsteroids();
  }
}
