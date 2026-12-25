const DEV_ONLY_SECRET = 'dev-only-insecure-secret-change-me';

// Valores que estão no repositório público: qualquer pessoa conseguiria
// assinar uma sessão com eles.
const PUBLIC_SECRETS = [DEV_ONLY_SECRET, 'troque-por-um-valor-aleatorio-forte-antes-de-produção'];

/**
 * Segredo que assina o cookie de sessão (ADR-040). Em produção, recusa iniciar
 * sem um valor próprio, em vez de usar em silêncio o padrão de desenvolvimento.
 */
export function resolveJwtSecret(env: NodeJS.ProcessEnv = process.env): string {
  const secret = env.JWT_SECRET?.trim();
  if (env.NODE_ENV === 'production' && (!secret || PUBLIC_SECRETS.includes(secret))) {
    throw new Error(
      'JWT_SECRET ausente ou com valor público de exemplo. Defina um valor próprio (ex.: openssl rand -hex 32).',
    );
  }
  // Devolve o valor original, sem trim: mudar a chave encerraria as sessões ativas.
  return secret ? env.JWT_SECRET! : DEV_ONLY_SECRET;
}
