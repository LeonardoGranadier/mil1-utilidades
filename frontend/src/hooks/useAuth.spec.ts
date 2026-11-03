import { act, renderHook, waitFor } from '@testing-library/react';
import * as authService from '../services/auth';
import { useAuth } from './useAuth';

vi.mock('../services/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/auth')>();
  return { ...actual, getCurrentUser: vi.fn(), logout: vi.fn(), deleteAccount: vi.fn() };
});

const FAKE_USER = { id: 1, name: 'Ana', email: 'ana@example.com', avatarUrl: null };

describe('useAuth', () => {
  afterEach(() => {
    vi.mocked(authService.getCurrentUser).mockReset();
    vi.mocked(authService.logout).mockReset();
    vi.mocked(authService.deleteAccount).mockReset();
  });

  it('starts loading, then resolves to null when nobody is logged in', async () => {
    vi.mocked(authService.getCurrentUser).mockResolvedValue(null);
    const { result } = renderHook(() => useAuth());

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.user).toBeNull();
  });

  it('treats a failed session check (backend down / offline) as logged out, without an unhandled rejection', async () => {
    const unhandled = vi.fn();
    process.on('unhandledRejection', unhandled);
    vi.mocked(authService.getCurrentUser).mockRejectedValue(new Error('Não foi possível conectar ao servidor.'));
    const { result } = renderHook(() => useAuth());

    await waitFor(() => expect(result.current.loading).toBe(false));
    await new Promise((resolve) => setTimeout(resolve, 0));
    process.off('unhandledRejection', unhandled);

    expect(result.current.user).toBeNull();
    expect(unhandled).not.toHaveBeenCalled();
  });

  it('resolves to the current user when logged in', async () => {
    vi.mocked(authService.getCurrentUser).mockResolvedValue(FAKE_USER);
    const { result } = renderHook(() => useAuth());

    await waitFor(() => expect(result.current.user).toEqual(FAKE_USER));
  });

  it('clears the user after logout', async () => {
    vi.mocked(authService.getCurrentUser).mockResolvedValue(FAKE_USER);
    vi.mocked(authService.logout).mockResolvedValue(undefined);
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.user).toEqual(FAKE_USER));

    await act(() => result.current.logout());

    expect(result.current.user).toBeNull();
  });

  it('clears the user after deleting the account', async () => {
    vi.mocked(authService.getCurrentUser).mockResolvedValue(FAKE_USER);
    vi.mocked(authService.deleteAccount).mockResolvedValue(undefined);
    const { result } = renderHook(() => useAuth());
    await waitFor(() => expect(result.current.user).toEqual(FAKE_USER));

    await act(() => result.current.deleteAccount());

    expect(result.current.user).toBeNull();
  });
});
