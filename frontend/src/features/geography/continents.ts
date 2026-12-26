import type { Continent } from './countries';

export const CONTINENT_NAMES: Record<'pt' | 'en', Record<Continent, string>> = {
  pt: { africa: 'África', america: 'América', asia: 'Ásia', europe: 'Europa', oceania: 'Oceania' },
  en: { africa: 'Africa', america: 'Americas', asia: 'Asia', europe: 'Europe', oceania: 'Oceania' },
};

export const flagUrl = (code: string) => `/flags/${code.toLowerCase()}.webp`;
