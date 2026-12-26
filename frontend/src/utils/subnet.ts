export type AddressKind = 'private' | 'loopback' | 'linkLocal' | 'carrier' | 'multicast' | 'reserved' | 'documentation' | 'public';

export interface Subnet {
  prefix: number;
  mask: string;
  wildcard: string;
  network: string;
  broadcast: string;
  firstHost: string;
  lastHost: string;
  hosts: number;
  kind: AddressKind;
}

// Contas com multiplicação, e não `<<`: em 32 bits o JavaScript devolve
// números negativos, e `<< 32` não desloca nada.
const blockSize = (prefix: number) => 2 ** (32 - prefix);
const maskNumber = (prefix: number) => 2 ** 32 - blockSize(prefix);

export function toIp(value: number): string {
  return [24, 16, 8, 0].map((shift) => Math.floor(value / 2 ** shift) % 256).join('.');
}

export function parseIp(text: string): number | null {
  const parts = text.split('.');
  // "010" é ambíguo: alguns sistemas leem como octal.
  if (parts.length !== 4 || parts.some((part) => !/^(0|[1-9]\d{0,2})$/.test(part) || Number(part) > 255)) return null;
  return parts.reduce((total, part) => total * 256 + Number(part), 0);
}

function parsePrefix(text: string): number | null {
  if (/^\d{1,2}$/.test(text)) return Number(text) <= 32 ? Number(text) : null;
  const mask = parseIp(text);
  if (mask === null) return null;
  for (let prefix = 0; prefix <= 32; prefix++) if (maskNumber(prefix) === mask) return prefix;
  return null;
}

/** "192.168.0.10/24" ou "192.168.0.10 255.255.255.0". */
export function parseCidr(text: string): { ip: number; prefix: number } | null {
  const match = /^([\d.]+)(?:\s*\/\s*|\s+)([\d.]+)$/.exec(text.trim());
  const ip = match && parseIp(match[1]);
  const prefix = match && parsePrefix(match[2]);
  return ip === null || prefix === null ? null : { ip, prefix };
}

const KINDS: [string, number, AddressKind][] = [
  ['10.0.0.0', 8, 'private'],
  ['172.16.0.0', 12, 'private'],
  ['192.168.0.0', 16, 'private'],
  ['127.0.0.0', 8, 'loopback'],
  ['169.254.0.0', 16, 'linkLocal'],
  ['100.64.0.0', 10, 'carrier'],
  ['192.0.2.0', 24, 'documentation'],
  ['198.51.100.0', 24, 'documentation'],
  ['203.0.113.0', 24, 'documentation'],
  ['224.0.0.0', 4, 'multicast'],
  ['240.0.0.0', 4, 'reserved'],
  ['0.0.0.0', 8, 'reserved'],
];

function kindOf(ip: number): AddressKind {
  const found = KINDS.find(([start, prefix]) => Math.floor(ip / blockSize(prefix)) === Math.floor(parseIp(start)! / blockSize(prefix)));
  return found ? found[2] : 'public';
}

export function describeSubnet(ip: number, prefix: number): Subnet {
  const size = blockSize(prefix);
  const network = Math.floor(ip / size) * size;
  const last = network + size - 1;
  // /31 liga dois pontos e usa os dois endereços (RFC 3021); /32 é um só.
  const small = prefix >= 31;
  return {
    prefix,
    mask: toIp(maskNumber(prefix)),
    wildcard: toIp(size - 1),
    network: toIp(network),
    broadcast: toIp(last),
    firstHost: toIp(small ? network : network + 1),
    lastHost: toIp(small ? last : last - 1),
    hosts: small ? size : size - 2,
    kind: kindOf(ip),
  };
}

/** As primeiras `limit` redes `/newPrefix` dentro da rede. */
export function splitSubnet(ip: number, prefix: number, newPrefix: number, limit: number): { total: number; subnets: Subnet[] } {
  const start = Math.floor(ip / blockSize(prefix)) * blockSize(prefix);
  const total = 2 ** (newPrefix - prefix);
  return {
    total,
    subnets: Array.from({ length: Math.min(total, limit) }, (_, index) => describeSubnet(start + index * blockSize(newPrefix), newPrefix)),
  };
}
