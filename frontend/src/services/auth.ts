import { apiDelete, apiPostNoBody, request } from './api';

const API_URL = import.meta.env.VITE_API_URL;

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  avatarUrl: string | null;
}

/** URL de navegação de página inteira (não `fetch`) — o login por OAuth
 * precisa do redirecionamento completo do navegador até o Google e de
 * volta, não dá pra fazer isso via XHR/fetch (ADR-040). */
export function googleLoginUrl(): string {
  return `${API_URL}/auth/google`;
}

/** `null` (não erro) quando não há sessão — 401 é o resultado normal e
 * esperado de "ninguém logado", não uma falha a tratar como as outras
 * chamadas de API. */
export async function getCurrentUser(): Promise<AuthUser | null> {
  const response = await request(`${API_URL}/auth/me`, { credentials: 'include' });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Erro ${response.status} ao verificar sessão`);
  return response.json() as Promise<AuthUser>;
}

export function logout(): Promise<void> {
  return apiPostNoBody('/auth/logout');
}

export function deleteAccount(): Promise<void> {
  return apiDelete('/auth/me');
}
