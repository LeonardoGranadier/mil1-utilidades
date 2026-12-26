import type { Region } from './brazilStates';

export const REGION_NAMES: Record<'pt' | 'en', Record<Region, string>> = {
  pt: { N: 'Norte', NE: 'Nordeste', CO: 'Centro-Oeste', SE: 'Sudeste', S: 'Sul' },
  en: { N: 'North', NE: 'Northeast', CO: 'Center-West', SE: 'Southeast', S: 'South' },
};
