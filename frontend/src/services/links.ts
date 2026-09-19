import type { ShortLink } from '../types/link';
import { apiPost } from './api';

export function createShortLink(url: string): Promise<ShortLink> {
  return apiPost<ShortLink>('/links', { url });
}

export function buildShortUrl(code: string): string {
  return `${import.meta.env.VITE_API_URL}/links/${code}`;
}
