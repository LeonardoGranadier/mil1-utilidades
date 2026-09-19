import { TranscriptionJobStore } from './transcription-job-store.service.js';

describe('TranscriptionJobStore', () => {
  it('starts a job as "queued"', () => {
    const store = new TranscriptionJobStore();
    store.create('job-1');

    expect(store.get('job-1')).toEqual({ status: 'queued' });
  });

  it('transitions through processing to completed, keeping the text', () => {
    const store = new TranscriptionJobStore();
    store.create('job-1');

    store.markProcessing('job-1');
    expect(store.get('job-1')?.status).toBe('processing');

    store.markCompleted('job-1', 'texto transcrito');
    expect(store.get('job-1')).toEqual({ status: 'completed', text: 'texto transcrito' });
  });

  it('transitions to failed, keeping the error message', () => {
    const store = new TranscriptionJobStore();
    store.create('job-1');

    store.markFailed('job-1', 'não foi possível transcrever');
    expect(store.get('job-1')).toEqual({ status: 'failed', errorMessage: 'não foi possível transcrever' });
  });

  it('returns undefined for a job that never existed', () => {
    const store = new TranscriptionJobStore();

    expect(store.get('nunca-existiu')).toBeUndefined();
  });

  it('silently ignores updates to a job that was never created (or already evicted)', () => {
    const store = new TranscriptionJobStore();

    expect(() => store.markCompleted('fantasma', 'texto')).not.toThrow();
    expect(store.get('fantasma')).toBeUndefined();
  });

  it('evicts a job after the TTL', () => {
    vi.useFakeTimers();
    const store = new TranscriptionJobStore();
    store.create('job-1');

    expect(store.get('job-1')).toBeDefined();

    vi.advanceTimersByTime(10 * 60 * 1000 + 1);

    expect(store.get('job-1')).toBeUndefined();
    vi.useRealTimers();
  });
});
