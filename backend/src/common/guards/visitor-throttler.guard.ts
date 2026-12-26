import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Request } from 'express';
import { clientIp } from '../client-ip.js';

/** Limite de requisições (ADR-016) contado por visitante (ADR-126). */
@Injectable()
export class VisitorThrottlerGuard extends ThrottlerGuard {
  protected override getTracker(request: Request): Promise<string> {
    return super.getTracker({ ip: clientIp(request) });
  }
}
