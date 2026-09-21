/**
 * Opções de conexão do Redis compartilhadas por toda fila BullMQ do projeto
 * (piloto de transcrição, ADR-019, e os 6 workers generalizados, ADR-020).
 *
 * Bug real encontrado testando contra o Redis gerenciado do Railway (exige
 * autenticação, diferente do Redis sem senha do Docker Compose local): as
 * duas implementações duplicadas desta função (antes de virar este arquivo
 * compartilhado) só extraíam host/porta da REDIS_URL, nunca usuário/senha —
 * toda conexão falhava na autenticação e ficava tentando de novo pra sempre
 * (`maxRetriesPerRequest: null`, exigido pelo BullMQ), travando qualquer
 * requisição que dependesse da fila sem nunca dar erro nem timeout visível.
 */
export function redisConnectionOptions() {
  const url = new URL(process.env.REDIS_URL ?? 'redis://localhost:6379');
  return {
    host: url.hostname,
    port: Number(url.port || 6379),
    username: url.username || undefined,
    password: url.password || undefined,
    tls: url.protocol === 'rediss:' ? {} : undefined,
    // Exigido pelo BullMQ — ver ADR-019.
    maxRetriesPerRequest: null,
  };
}
