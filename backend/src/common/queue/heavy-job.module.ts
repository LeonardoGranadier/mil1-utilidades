import { Global, Module } from '@nestjs/common';
import { HeavyJobStore } from './heavy-job-store.service.js';

// Global: HeavyJobStore é compartilhado entre os módulos images/pdf/video/audio
// (jobId é um UUID por fila, sem risco de colisão entre tipos diferentes).
@Global()
@Module({
  providers: [HeavyJobStore],
  exports: [HeavyJobStore],
})
export class HeavyJobModule {}
