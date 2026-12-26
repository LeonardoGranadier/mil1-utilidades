import { Module } from '@nestjs/common';
import { CongressController } from './congress.controller.js';
import { CongressService } from './congress.service.js';

@Module({
  controllers: [CongressController],
  providers: [CongressService],
})
export class CongressModule {}
