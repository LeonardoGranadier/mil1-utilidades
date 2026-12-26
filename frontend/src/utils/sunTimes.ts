// Horários do sol pelas equações da NOAA (gml.noaa.gov/grad/solcalc), com
// precisão de cerca de um minuto nas latitudes do Brasil (ADR-106).

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const deg = (radians: number) => (radians * 180) / Math.PI;

// Conta o tamanho do sol e a curvatura da luz na atmosfera.
const SUNRISE_ZENITH = 90.833;
// Crepúsculo civil: já dá para enxergar bem sem luz artificial.
const TWILIGHT_ZENITH = 96;

/** Declinação (graus) e equação do tempo (minutos) em um instante. */
function sunAt(time: number): { declination: number; equation: number } {
  const t = (time / 86_400_000 + 2440587.5 - 2451545) / 36525;
  const longitude = 280.46646 + t * (36000.76983 + t * 0.0003032);
  const anomaly = rad(357.52911 + t * (35999.05029 - 0.0001537 * t));
  const eccentricity = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
  const center =
    Math.sin(anomaly) * (1.914602 - t * (0.004817 + 0.000014 * t)) +
    Math.sin(2 * anomaly) * (0.019993 - 0.000101 * t) +
    Math.sin(3 * anomaly) * 0.000289;
  const node = rad(125.04 - 1934.136 * t);
  const apparent = rad(longitude + center - 0.00569 - 0.00478 * Math.sin(node));
  const obliquity = rad(23.439291 - t * 0.0130042 + 0.00256 * Math.cos(node));
  const y = Math.tan(obliquity / 2) ** 2;
  const l = rad(longitude);
  return {
    declination: deg(Math.asin(Math.sin(obliquity) * Math.sin(apparent))),
    equation:
      4 *
      deg(
        y * Math.sin(2 * l) -
          2 * eccentricity * Math.sin(anomaly) +
          4 * eccentricity * y * Math.sin(anomaly) * Math.cos(2 * l) -
          0.5 * y * y * Math.sin(4 * l) -
          1.25 * eccentricity * eccentricity * Math.sin(2 * anomaly),
      ),
  };
}

export interface Place {
  latitude: number;
  longitude: number;
  /** Horas em relação a UTC. */
  utcOffset: number;
}

/** Minutos desde a meia-noite do lugar. */
export interface SunTimes {
  dawn: number;
  sunrise: number;
  noon: number;
  sunset: number;
  dusk: number;
  /** Minutos de sol. */
  dayLength: number;
}

/** `date` no formato AAAA-MM-DD. Só para latitudes sem sol da meia-noite. */
export function getSunTimes(date: string, { latitude, longitude, utcOffset }: Place): SunTimes {
  const midnight = Date.parse(`${date}T00:00:00Z`) - utcOffset * 3_600_000;

  /** `side`: -1 antes do meio-dia, 1 depois, 0 o próprio meio-dia. */
  function event(zenith: number, side: -1 | 0 | 1): number {
    let minutes = 720;
    // O sol se move ao longo do dia: refaz a conta no horário encontrado.
    for (let pass = 0; pass < 3; pass += 1) {
      const { declination, equation } = sunAt(midnight + minutes * 60_000);
      const angle = deg(
        Math.acos(
          Math.cos(rad(zenith)) / (Math.cos(rad(latitude)) * Math.cos(rad(declination))) -
            Math.tan(rad(latitude)) * Math.tan(rad(declination)),
        ),
      );
      minutes = 720 - 4 * longitude - equation + utcOffset * 60 + side * 4 * angle;
    }
    return minutes;
  }

  const sunrise = event(SUNRISE_ZENITH, -1);
  const sunset = event(SUNRISE_ZENITH, 1);
  return {
    dawn: event(TWILIGHT_ZENITH, -1),
    sunrise,
    noon: event(SUNRISE_ZENITH, 0),
    sunset,
    dusk: event(TWILIGHT_ZENITH, 1),
    dayLength: sunset - sunrise,
  };
}

/** Dia mais longo e mais curto do ano de `date`. */
export function getYearExtremes(date: string, place: Place): Record<'longest' | 'shortest', { date: string; dayLength: number }> {
  const year = date.slice(0, 4);
  const days: { date: string; dayLength: number }[] = [];
  for (let time = Date.parse(`${year}-01-01T00:00:00Z`); ; time += 86_400_000) {
    const day = new Date(time).toISOString().slice(0, 10);
    if (!day.startsWith(year)) break;
    days.push({ date: day, dayLength: getSunTimes(day, place).dayLength });
  }
  return {
    longest: days.reduce((best, day) => (day.dayLength > best.dayLength ? day : best)),
    shortest: days.reduce((best, day) => (day.dayLength < best.dayLength ? day : best)),
  };
}

/** O dia de hoje no fuso do lugar, em AAAA-MM-DD. */
export function todayAt(utcOffset: number, now = Date.now()): string {
  return new Date(now + utcOffset * 3_600_000).toISOString().slice(0, 10);
}
