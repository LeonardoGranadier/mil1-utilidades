/**
 * Validação de **formato** de e-mail (sintaxe), não de existência real da
 * caixa postal — checar se um endereço realmente recebe e-mail exigiria
 * tentar entregar uma mensagem (handshake SMTP) ou consultar registro MX,
 * o que é bem mais invasivo e foge do que a ferramenta promete. Regex
 * pragmática (não a gramática RFC 5322 completa, que aceita casos exóticos
 * que nenhum provedor de e-mail de verdade usa) — mesmo padrão usado pelo
 * próprio `<input type="email">` dos navegadores.
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmailFormat(input: string): boolean {
  return EMAIL_REGEX.test(input.trim());
}
