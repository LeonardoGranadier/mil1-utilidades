/** Textos que as fontes públicas devolvem prontos em português, para o site em
 * inglês (ADR-119). O que não estiver nas listas aparece como veio. */

const HOLIDAYS: Record<string, string> = {
  'Confraternização mundial': "New Year's Day",
  Carnaval: 'Carnival',
  'Sexta-feira Santa': 'Good Friday',
  Páscoa: 'Easter Sunday',
  Tiradentes: 'Tiradentes Day',
  'Dia do trabalho': 'Labor Day',
  'Corpus Christi': 'Corpus Christi',
  'Independência do Brasil': 'Independence Day',
  'Nossa Senhora Aparecida': 'Our Lady of Aparecida',
  Finados: "All Souls' Day",
  'Proclamação da República': 'Republic Proclamation Day',
  'Dia da consciência negra': 'Black Awareness Day',
  Natal: 'Christmas Day',
};

const FUELS: Record<string, string> = {
  Gasolina: 'Gasoline',
  Álcool: 'Ethanol',
  Diesel: 'Diesel',
  Elétrico: 'Electric',
  Híbrido: 'Hybrid',
  Flex: 'Flex fuel',
  'Gás Natural': 'Natural gas',
};

const COMPANY_STATUS: Record<string, string> = {
  ATIVA: 'ACTIVE',
  BAIXADA: 'CLOSED',
  SUSPENSA: 'SUSPENDED',
  INAPTA: 'UNFIT (missing tax filings)',
  NULA: 'VOID',
};

const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export const holidayInEnglish = (name: string) => HOLIDAYS[name] ?? name;
export const fuelInEnglish = (fuel: string) => FUELS[fuel] ?? fuel;
export const companyStatusInEnglish = (status: string) => COMPANY_STATUS[status] ?? status;

/** "dezembro de 2026" → "December 2026". */
export function monthInEnglish(text: string): string {
  const [, name, year] = /^(\S+) de (\d{4})\s*$/.exec(text) ?? [];
  const month = MONTHS.indexOf(name?.toLowerCase());
  if (month < 0) return text;
  return new Date(Date.UTC(Number(year), month, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** "R$ 4.893,00" → "R$4,893.00". */
export function reaisInEnglish(text: string): string {
  const match = /^R\$\s*(\d{1,3}(?:\.\d{3})*|\d+),(\d{2})$/.exec(text.trim());
  if (!match) return text;
  return Number(`${match[1].replace(/\./g, '')}.${match[2]}`).toLocaleString('en-US', { style: 'currency', currency: 'BRL' });
}
