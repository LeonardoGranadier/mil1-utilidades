import { Module } from '@nestjs/common';
import { UtilitiesController } from './utilities.controller.js';
import { UtilitiesService } from './utilities.service.js';

@Module({
  controllers: [UtilitiesController],
  providers: [UtilitiesService],
})
export class UtilitiesModule {}
