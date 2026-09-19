// Tipos compartilhados pelas 7 filas assíncronas do backend (ADR-019/ADR-020).
export interface EnqueuedJob {
  jobId: string;
}

export interface JobStatusLike {
  status: 'queued' | 'processing' | 'completed' | 'failed';
  message?: string;
}
