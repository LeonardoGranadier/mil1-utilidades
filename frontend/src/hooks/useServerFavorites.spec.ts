import { act, renderHook, waitFor } from '@testing-library/react';
import * as syncService from '../services/sync';
import { useServerFavorites } from './useServerFavorites';

vi.mock('../services/sync', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/sync')>();
  return { ...actual, getServerFavorites: vi.fn(), addServerFavorite: vi.fn(), removeServerFavorite: vi.fn() };
});

describe('useServerFavorites', () => {
  afterEach(() => {
    vi.mocked(syncService.getServerFavorites).mockReset();
    vi.mocked(syncService.addServerFavorite).mockReset();
    vi.mocked(syncService.removeServerFavorite).mockReset();
  });

  it('stays empty and never fetches when disabled', () => {
    const { result } = renderHook(() => useServerFavorites(false));

    expect(result.current.favorites).toEqual([]);
    expect(syncService.getServerFavorites).not.toHaveBeenCalled();
  });

  it('fetches from the server when enabled', async () => {
    vi.mocked(syncService.getServerFavorites).mockResolvedValue(['pdf/comprimir']);
    const { result } = renderHook(() => useServerFavorites(true));

    await waitFor(() => expect(result.current.favorites).toEqual(['pdf/comprimir']));
  });

  it('adds a favorite via the API and updates state optimistically', async () => {
    vi.mocked(syncService.getServerFavorites).mockResolvedValue([]);
    vi.mocked(syncService.addServerFavorite).mockResolvedValue(undefined);
    const { result } = renderHook(() => useServerFavorites(true));
    await waitFor(() => expect(result.current.favorites).toEqual([]));

    await act(() => result.current.toggle('pdf/comprimir'));

    expect(syncService.addServerFavorite).toHaveBeenCalledWith('pdf/comprimir');
    expect(result.current.favorites).toEqual(['pdf/comprimir']);
  });

  it('removes a favorite via the API when toggled again', async () => {
    vi.mocked(syncService.getServerFavorites).mockResolvedValue(['pdf/comprimir']);
    vi.mocked(syncService.removeServerFavorite).mockResolvedValue(undefined);
    const { result } = renderHook(() => useServerFavorites(true));
    await waitFor(() => expect(result.current.favorites).toEqual(['pdf/comprimir']));

    await act(() => result.current.toggle('pdf/comprimir'));

    expect(syncService.removeServerFavorite).toHaveBeenCalledWith('pdf/comprimir');
    expect(result.current.favorites).toEqual([]);
  });

  it('refetches from the server when refetch() is called', async () => {
    vi.mocked(syncService.getServerFavorites).mockResolvedValueOnce([]).mockResolvedValueOnce(['pdf/juntar']);
    const { result } = renderHook(() => useServerFavorites(true));
    await waitFor(() => expect(result.current.favorites).toEqual([]));

    act(() => result.current.refetch());

    await waitFor(() => expect(result.current.favorites).toEqual(['pdf/juntar']));
    expect(syncService.getServerFavorites).toHaveBeenCalledTimes(2);
  });
});
