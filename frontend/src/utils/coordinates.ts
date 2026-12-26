export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Utm {
  zone: number;
  /** Faixa de latitude (C a X); N em diante é o hemisfério norte. */
  band: string;
  north: boolean;
  easting: number;
  northing: number;
}

/** Lê "-25.42, -49.27", "-25,42; -49,27" ou `25°25'12"S 49°16'12"O`.
 * `null` se não for uma coordenada completa e válida. */
export function parseCoordinates(raw: string): Coordinates | null {
  let text = raw.toUpperCase().replace(/[−–]/g, '-');
  // Com ponto no texto, a vírgula só separa; sem ponto, entre dígitos é decimal.
  text = text.includes('.') ? text.replace(/,/g, ' ') : text.replace(/(\d),(?=\d)/g, '$1.').replace(/,/g, ' ');
  text = text.replace(/[°º˚'’‘′"”“″;:]/g, ' ');

  const letters = text.match(/[A-Z]/g) ?? [];
  const numbers = text.match(/[-+]?\d+(\.\d+)?/g) ?? [];
  if (/[^\s]/.test(text.replace(/[-+]?\d+(\.\d+)?/g, ' ').replace(/[A-Z]/g, ' '))) return null;
  if (![2, 4, 6].includes(numbers.length) || ![0, 2].includes(letters.length)) return null;

  const half = numbers.length / 2;
  const angles = [numbers.slice(0, half), numbers.slice(half)].map((parts, index) => {
    const [degrees, ...rest] = parts;
    if (rest.some((part) => !/^\d/.test(part) || Number(part) >= 60)) return NaN;
    // Só a última parte pode ter casas decimais.
    if (parts.slice(0, -1).some((part) => part.includes('.'))) return NaN;
    const signed = /^[-+]/.test(degrees);
    if (signed && letters.length > 0) return NaN;
    const value = Math.abs(Number(degrees)) + Number(rest[0] ?? 0) / 60 + Number(rest[1] ?? 0) / 3600;
    // Pelo texto, e não pelo número, para "-0 30" continuar negativo.
    return degrees.startsWith('-') || 'SWO'.includes(letters[index] ?? '?') ? -value : value;
  });

  let [latitude, longitude] = angles;
  if (letters.length === 2) {
    const isLatitude = letters.map((letter) => 'NS'.includes(letter));
    const isLongitude = letters.map((letter) => 'EWLO'.includes(letter));
    if (isLongitude[0] && isLatitude[1]) [longitude, latitude] = angles;
    else if (!(isLatitude[0] && isLongitude[1])) return null;
  }
  return isValid({ latitude, longitude }) ? { latitude, longitude } : null;
}

function isValid({ latitude, longitude }: Coordinates): boolean {
  return Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
}

const pad = (value: number | string, size: number) => String(value).padStart(size, '0');

/** Graus, minutos e segundos. Arredonda antes de dividir, para nunca sair 60". */
export function formatDms({ latitude, longitude }: Coordinates): string {
  const format = (value: number, letter: string) => {
    const tenths = Math.round(Math.abs(value) * 36000);
    return `${Math.floor(tenths / 36000)}°${pad(Math.floor(tenths / 600) % 60, 2)}'${pad(((tenths % 600) / 10).toFixed(1), 4)}"${letter}`;
  };
  return `${format(latitude, latitude < 0 ? 'S' : 'N')} ${format(longitude, longitude < 0 ? 'W' : 'E')}`;
}

/** Graus e minutos decimais, comum em GPS náutico. */
export function formatDdm({ latitude, longitude }: Coordinates): string {
  const format = (value: number, letter: string) => {
    const thousandths = Math.round(Math.abs(value) * 60000);
    return `${Math.floor(thousandths / 60000)}°${pad(((thousandths % 60000) / 1000).toFixed(3), 6)}'${letter}`;
  };
  return `${format(latitude, latitude < 0 ? 'S' : 'N')} ${format(longitude, longitude < 0 ? 'W' : 'E')}`;
}

// UTM em WGS84, pelas séries de Krüger (erro abaixo de 1 mm dentro do fuso).
const F = 1 / 298.257223563;
const N = F / (2 - F);
const K0 = 0.9996;
const RADIUS = (6378137 / (1 + N)) * (1 + N ** 2 / 4 + N ** 4 / 64);
const E2 = (2 * Math.sqrt(N)) / (1 + N);
const ALPHA = [N / 2 - (2 * N ** 2) / 3 + (5 * N ** 3) / 16, (13 * N ** 2) / 48 - (3 * N ** 3) / 5, (61 * N ** 3) / 240];
const BETA = [N / 2 - (2 * N ** 2) / 3 + (37 * N ** 3) / 96, N ** 2 / 48 + N ** 3 / 15, (17 * N ** 3) / 480];
const DELTA = [2 * N - (2 * N ** 2) / 3 - 2 * N ** 3, (7 * N ** 2) / 3 - (8 * N ** 3) / 5, (56 * N ** 3) / 15];
const RAD = Math.PI / 180;
const FALSE_EASTING = 500_000;
const FALSE_NORTHING = 10_000_000;

const centralMeridian = (zone: number) => zone * 6 - 183;

function zoneOf({ latitude, longitude }: Coordinates): number {
  // Exceções oficiais: sudoeste da Noruega e Svalbard.
  if (latitude >= 56 && latitude < 64 && longitude >= 3 && longitude < 12) return 32;
  if (latitude >= 72 && longitude >= 0 && longitude < 42) return longitude < 9 ? 31 : longitude < 21 ? 33 : longitude < 33 ? 35 : 37;
  return Math.min(Math.floor((longitude + 180) / 6) + 1, 60);
}

/** `null` perto dos polos, onde o UTM não vale. */
export function toUtm(point: Coordinates): Utm | null {
  const { latitude, longitude } = point;
  if (latitude < -80 || latitude > 84) return null;
  const zone = zoneOf(point);
  const sin = Math.sin(latitude * RAD);
  const lambda = (longitude - centralMeridian(zone)) * RAD;
  const t = Math.sinh(Math.atanh(sin) - E2 * Math.atanh(E2 * sin));
  const xi = Math.atan2(t, Math.cos(lambda));
  const eta = Math.atanh(Math.sin(lambda) / Math.sqrt(1 + t * t));
  let x = eta;
  let y = xi;
  ALPHA.forEach((a, index) => {
    const k = 2 * (index + 1);
    x += a * Math.cos(k * xi) * Math.sinh(k * eta);
    y += a * Math.sin(k * xi) * Math.cosh(k * eta);
  });
  const north = latitude >= 0;
  return {
    zone,
    band: 'CDEFGHJKLMNPQRSTUVWX'[Math.min(Math.floor((latitude + 80) / 8), 19)],
    north,
    easting: FALSE_EASTING + K0 * RADIUS * x,
    northing: (north ? 0 : FALSE_NORTHING) + K0 * RADIUS * y,
  };
}

/** `null` se os números não caem em um ponto válido daquele fuso. */
export function fromUtm({ zone, north, easting, northing }: Omit<Utm, 'band'>): Coordinates | null {
  if (!Number.isInteger(zone) || zone < 1 || zone > 60) return null;
  if (!(easting >= 100_000 && easting < 1_000_000) || !(northing >= 0 && northing <= FALSE_NORTHING)) return null;
  const y = (northing - (north ? 0 : FALSE_NORTHING)) / (K0 * RADIUS);
  const x = (easting - FALSE_EASTING) / (K0 * RADIUS);
  let xi = y;
  let eta = x;
  BETA.forEach((b, index) => {
    const k = 2 * (index + 1);
    xi -= b * Math.sin(k * y) * Math.cosh(k * x);
    eta -= b * Math.cos(k * y) * Math.sinh(k * x);
  });
  const chi = Math.asin(Math.sin(xi) / Math.cosh(eta));
  let phi = chi;
  DELTA.forEach((d, index) => {
    phi += d * Math.sin(2 * (index + 1) * chi);
  });
  const latitude = phi / RAD;
  const longitude = centralMeridian(zone) + Math.atan2(Math.sinh(eta), Math.cos(xi)) / RAD;
  if (latitude < -80.5 || latitude > 84.5) return null;
  return { latitude, longitude: ((((longitude + 180) % 360) + 360) % 360) - 180 };
}
