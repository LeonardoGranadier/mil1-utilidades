import { act, renderHook, waitFor } from '@testing-library/react';
import * as syncService from '../services/sync';
import { useServerHistory } from './useServerHistory';

vi.mock('../services/sync', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/sync')>();
  return { ...actual, getServerHistory: vi.fn(), recordServerVisit: vi.fn(), clearServerHistory: vi.fn() };
});

describe('useServerHistory', () => {
  afterEach(() => {
    vi.mocked(syncService.getServerHistory).mockReset();
    vi.mocked(syncService.recordServerVisit).mockReset();
    vi.mocked(syncService.clearServerHistory).mockReset();
  });

  it('stays empty and never fetches when disabled', () => {
    const { result } = renderHook(() => useServerHistory(false));

    expect(result.current.history).toEqual([]);
    expect(syncService.getServerHistory).not.toHaveBeenCalled();
  });

  it('fetches from the server when enabled', async () => {
    vi.mocked(syncService.getServerHistory).mockResolvedValue([{ id: 'pdf/comprimir', visitedAt: 1000 }]);
    const { result } = renderHook(() => useServerHistory(true));

    await waitFor(() => expect(result.current.history).toEqual([{ id: 'pdf/comprimir', visitedAt: 1000 }]));
  });

  it('records a visit via the API and puts it first', async () => {
    vi.mocked(syncService.getServerHistory).mockResolvedValue([{ id: 'pdf/comprimir', visitedAt: 1000 }]);
    vi.mocked(syncService.recordServerVisit).mockResolvedValue(undefined);
    const { result } = renderHook(() => useServerHistory(true));
    await waitFor(() => expect(result.current.history).toHaveLength(1));

    await act(() => result.current.record('dev-tools/json-formatter'));

    expect(syncService.recordServerVisit).toHaveBeenCalledWith('dev-tools/json-formatter');
    expect(result.current.history[0].id).toBe('dev-tools/json-formatter');
    expect(result.current.history).toHaveLength(2);
  });

  it('clears the history via the API', async () => {
    vi.mocked(syncService.getServerHistory).mockResolvedValue([{ id: 'pdf/comprimir', visitedAt: 1000 }]);
    vi.mocked(syncService.clearServerHistory).mockResolvedValue(undefined);
    const { result } = renderHook(() => useServerHistory(true));
    await waitFor(() => expect(result.current.history).toHaveLength(1));

    await act(() => result.current.clear());

    expect(syncService.clearServerHistory).toHaveBeenCalled();
    expect(result.current.history).toEqual([]);
  });

  it('refetches from the server when refetch() is called', async () => {
    vi.mocked(syncService.getServerHistory)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ id: 'pdf/juntar', visitedAt: 2000 }]);
    const { result } = renderHook(() => useServerHistory(true));
    await waitFor(() => expect(result.current.history).toEqual([]));

    act(() => result.current.refetch());

    await waitFor(() => expect(result.current.history).toEqual([{ id: 'pdf/juntar', visitedAt: 2000 }]));
  });
});
