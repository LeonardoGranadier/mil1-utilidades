import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Sentry from '@sentry/nestjs';
import { config as loadDotenv } from 'dotenv';

// Precisa ser o PRIMEIRO import em main.ts (antes de qualquer outro módulo,
// inclusive @nestjs/core) — é assim que o Sentry consegue instrumentar
// automaticamente HTTP/Express/etc antes deles serem carregados. Isso roda
// ANTES do ConfigModule.forRoot() (app.module.ts) ter a chance de carregar
// o .env — então carrega o mesmo arquivo aqui também, cedo o bastante para
// process.env.SENTRY_DSN existir na hora certa (dotenv não sobrescreve
// valores já definidos, então isso não conflita com o carregamento normal).
const srcDir = path.dirname(fileURLToPath(import.meta.url));
loadDotenv({ path: path.resolve(srcDir, '../../.env') });

// Opcional de propósito (ADR-023): sem SENTRY_DSN (padrão em dev local),
// Sentry.init() nunca roda — as chamadas de captureException() no resto do
// código viram no-ops seguros, sem exigir conta/DSN pra rodar localmente.
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV ?? 'development',
    // Fração de requisições com tracing de performance habilitado — não
    // afeta captura de erro (isso sempre acontece independente disso).
    // Baixo de propósito: monitorar erro é o objetivo real aqui, não
    // performance; evita gastar cota do plano gratuito à toa.
    tracesSampleRate: 0.1,
  });
}
