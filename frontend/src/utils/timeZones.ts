const formatters = new Map<string, Intl.DateTimeFormat>();

/** Diferença para o UTC, em minutos, naquele instante e fuso. */
export function offsetAt(zone: string, instant: number): number {
  let formatter = formatters.get(zone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    formatters.set(zone, formatter);
  }
  const part = Object.fromEntries(formatter.formatToParts(instant).map(({ type, value }) => [type, Number(value)]));
  const wall = Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute, part.second);
  return Math.round((wall - Math.floor(instant / 1000) * 1000) / 60000);
}

/** Instante de uma data e hora locais ("2026-12-26T15:30"). `null` se a data
 * for inválida ou fora de 1970 a 2100. */
export function instantOf(local: string, zone: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null;
  const asUtc = Date.parse(`${local}Z`);
  const year = Number(local.slice(0, 4));
  if (Number.isNaN(asUtc) || year < 1970 || year > 2100) return null;
  // A segunda passada acerta as horas em volta da troca do horário de verão.
  const guess = asUtc - offsetAt(zone, asUtc) * 60000;
  return asUtc - offsetAt(zone, guess) * 60000;
}

/** O inverso de `instantOf`, no formato do campo de data e hora. */
export function localOf(instant: number, zone: string): string {
  return new Date(instant + offsetAt(zone, instant) * 60000).toISOString().slice(0, 16);
}

/** Dias de calendário entre as datas locais: 1 é "amanhã", -1 é "ontem". */
export function dayDifference(instant: number, zone: string, base: string): number {
  const day = (name: string) => Date.parse(localOf(instant, name).slice(0, 10));
  return (day(zone) - day(base)) / 86_400_000;
}
