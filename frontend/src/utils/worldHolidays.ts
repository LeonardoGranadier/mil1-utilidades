export type HolidayKind = 'public' | 'bank' | 'optional' | 'school' | 'authorities' | 'observance';

export interface WorldHoliday {
  date: string;
  /** Em inglês. */
  name: string;
  localName: string;
  kind: HolidayKind;
  /** Siglas das regiões onde vale; vazio quando vale no país todo. */
  regions: string[];
}

/** O serviço aceita 50 anos para trás e 50 para a frente (visto em 2026-12-26). */
export const YEARS_AROUND = 50;

// Do que mais libera o dia para o que menos libera.
const KINDS: HolidayKind[] = ['public', 'bank', 'school', 'authorities', 'optional', 'observance'];

export function parseHolidays(raw: unknown): WorldHoliday[] {
  if (!Array.isArray(raw)) throw new Error('Unexpected holidays response');
  return (raw as { date: string; name: string; localName: string; types?: string[]; counties?: string[] | null }[])
    .map(({ date, name, localName, types, counties }) => ({
      date,
      name,
      localName,
      kind: KINDS.find((kind) => types?.some((type) => type.toLowerCase() === kind)) ?? 'observance',
      regions: (counties ?? []).map((code) => code.replace(/^[A-Z]{2}-/, '')),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function parseHolidayCountries(raw: unknown): string[] {
  const codes = Array.isArray(raw) ? raw.map((item) => (item as { countryCode?: unknown }).countryCode) : [];
  const valid = codes.filter((code): code is string => typeof code === 'string' && /^[A-Z]{2}$/.test(code));
  if (valid.length === 0) throw new Error('Unexpected countries response');
  return valid;
}

const PORTUGUESE: Record<string, string> = {
  "New Year's Day": 'Ano-Novo',
  "New Year's Eve": 'Véspera de Ano-Novo',
  Epiphany: 'Dia de Reis',
  Carnival: 'Carnaval',
  'Maundy Thursday': 'Quinta-feira Santa',
  'Good Friday': 'Sexta-feira Santa',
  'Holy Saturday': 'Sábado de Aleluia',
  'Easter Sunday': 'Páscoa',
  'Easter Monday': 'Segunda-feira de Páscoa',
  'Labour Day': 'Dia do Trabalho',
  'Labor Day': 'Dia do Trabalho',
  'Ascension Day': 'Ascensão do Senhor',
  Pentecost: 'Pentecostes',
  'Whit Sunday': 'Pentecostes',
  'Whit Monday': 'Segunda-feira de Pentecostes',
  'Corpus Christi': 'Corpus Christi',
  "Saint Joseph's Day": 'Dia de São José',
  "Saint Patrick's Day": 'Dia de São Patrício',
  "St. John's Day": 'Dia de São João',
  'Saint Peter and Saint Paul': 'São Pedro e São Paulo',
  Assumption: 'Assunção de Nossa Senhora',
  'Assumption Day': 'Assunção de Nossa Senhora',
  'Assumption of Mary': 'Assunção de Nossa Senhora',
  'Reformation Day': 'Dia da Reforma Protestante',
  'All Saints Day': 'Dia de Todos os Santos',
  "All Saints' Day": 'Dia de Todos os Santos',
  "All Souls' Day": 'Finados',
  'Immaculate Conception': 'Imaculada Conceição',
  'Christmas Eve': 'Véspera de Natal',
  'Christmas Day': 'Natal',
  "St. Stephen's Day": 'Dia de Santo Estêvão (26 de dezembro)',
  'Boxing Day': 'Boxing Day (26 de dezembro)',
  'Independence Day': 'Dia da Independência',
  'Republic Day': 'Dia da República',
  'Constitution Day': 'Dia da Constituição',
  'National Day': 'Dia Nacional',
  'National Holiday': 'Feriado nacional',
  'National holiday': 'Feriado nacional',
  'Revolution Day': 'Dia da Revolução',
  'Victory Day': 'Dia da Vitória',
  'Victory in Europe Day': 'Dia da Vitória na Europa',
  'Liberation Day': 'Dia da Libertação',
  'Armistice Day': 'Dia do Armistício',
  'Veterans Day': 'Dia dos Veteranos',
  'Remembrance Day': 'Dia da Memória',
  Thanksgiving: 'Dia de Ação de Graças',
  'Thanksgiving Day': 'Dia de Ação de Graças',
  'Martin Luther King, Jr. Day': 'Dia de Martin Luther King Jr.',
  'Presidents Day': 'Dia dos Presidentes',
  'Memorial Day': 'Memorial Day (mortos em guerra)',
  'Columbus Day': 'Dia de Colombo',
  "International Women's Day": 'Dia Internacional da Mulher',
  "Women's Day": 'Dia da Mulher',
  "Children's Day": 'Dia das Crianças',
  "Mother's Day": 'Dia das Mães',
  "Father's Day": 'Dia dos Pais',
  'Chinese New Year': 'Ano-Novo Chinês',
  'Lunar New Year': 'Ano-Novo Lunar',
};

/** O nome em inglês quando não há tradução conhecida. */
export function holidayName(name: string, language: 'pt' | 'en'): string {
  return language === 'pt' ? (PORTUGUESE[name] ?? name) : name;
}
