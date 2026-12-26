import { Module } from '@nestjs/common';
import { AstronomyController } from './astronomy.controller.js';
import { AstronomyService } from './astronomy.service.js';

@Module({
  controllers: [AstronomyController],
  providers: [AstronomyService],
})
export class AstronomyModule {}
