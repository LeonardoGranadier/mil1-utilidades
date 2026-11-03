// "exemplo.com" e "www.site.com.br" são o jeito comum de colar um endereço;
// com type="url" o navegador barrava o envio com uma mensagem própria (em
// inglês, no Chrome em EN). Sem "://", assume https (ADR-091). Com outro
// esquema (ftp://, javascript:), vai como está e o backend recusa.
export function normalizeUrlInput(input: string): string {
  const trimmed = input.trim();
  if (trimmed === '' || /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}
