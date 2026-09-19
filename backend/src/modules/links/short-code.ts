import { randomInt } from 'node:crypto';

// Alfabeto sem caracteres visualmente ambíguos (sem 0/O, 1/l/I).
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const DEFAULT_LENGTH = 7;

export function generateShortCode(length = DEFAULT_LENGTH): string {
  let code = '';
  for (let i = 0; i < length; i++) {
    code += ALPHABET[randomInt(ALPHABET.length)];
  }
  return code;
}
