import type { HealthStatus } from '../types/health';
import { apiGet } from './api';

export function getHealth(): Promise<HealthStatus> {
  return apiGet<HealthStatus>('/health');
}
