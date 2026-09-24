import { deleteAccount, getCurrentUser, googleLoginUrl, logout } from './auth';

describe('googleLoginUrl', () => {
  it('points to the backend Google OAuth route', () => {
    expect(googleLoginUrl()).toBe(`${import.meta.env.VITE_API_URL}/auth/google`);
  });
});

describe('getCurrentUser', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns null (not an error) for a 401 — that is the normal "nobody logged in" case', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 401 }));
    vi.stubGlobal('fetch', fetchMock);

    expect(await getCurrentUser()).toBeNull();
    expect(fetchMock).toHaveBeenCalledWith(`${import.meta.env.VITE_API_URL}/auth/me`, { credentials: 'include' });
  });

  it('returns the user for a successful response', async () => {
    const user = { id: 1, name: 'Ana', email: 'ana@example.com', avatarUrl: null };
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify(user), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    vi.stubGlobal('fetch', fetchMock);

    expect(await getCurrentUser()).toEqual(user);
  });

  it('throws for an unexpected error status (not 401)', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 500 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(getCurrentUser()).rejects.toThrow('Erro 500 ao verificar sessão');
  });
});

describe('logout', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts to /auth/logout', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);

    await logout();

    expect(fetchMock).toHaveBeenCalledWith(`${import.meta.env.VITE_API_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  });
});

describe('deleteAccount', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('deletes to /auth/me', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);

    await deleteAccount();

    expect(fetchMock).toHaveBeenCalledWith(`${import.meta.env.VITE_API_URL}/auth/me`, {
      method: 'DELETE',
      credentials: 'include',
    });
  });
});
