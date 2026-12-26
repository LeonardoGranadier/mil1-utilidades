export const DECIMAL_UNITS = ['B', 'kB', 'MB', 'GB', 'TB', 'PB'] as const;
export const BINARY_UNITS = ['KiB', 'MiB', 'GiB', 'TiB', 'PiB'] as const;
export const BIT_UNITS = ['bit', 'kbit', 'Mbit', 'Gbit'] as const;
export type StorageUnit = (typeof DECIMAL_UNITS)[number] | (typeof BINARY_UNITS)[number] | (typeof BIT_UNITS)[number];

/** Quantos bytes tem cada unidade. */
const BYTES = Object.fromEntries([
  ...DECIMAL_UNITS.map((unit, power) => [unit, 1000 ** power]),
  ...BINARY_UNITS.map((unit, index) => [unit, 1024 ** (index + 1)]),
  ...BIT_UNITS.map((unit, power) => [unit, 1000 ** power / 8]),
]) as Record<StorageUnit, number>;

export const convertStorage = (value: number, from: StorageUnit, to: StorageUnit) => (value * BYTES[from]) / BYTES[to];
