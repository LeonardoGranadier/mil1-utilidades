const RELOAD_KEY = 'mil1:reloaded-at';
const RELOAD_INTERVAL_MS = 60_000;

/** Avisa quando uma versão nova do site assume esta página, que continua com o
 * código antigo até recarregar. Na primeira visita não havia versão anterior,
 * então não há o que avisar. Devolve a função que para de escutar. */
export function onNewVersion(notify: () => void): () => void {
  const worker = navigator.serviceWorker;
  if (!worker?.controller) return () => {};
  worker.addEventListener('controllerchange', notify);
  return () => worker.removeEventListener('controllerchange', notify);
}

/** A versão nova apaga os arquivos da antiga: abrir uma ferramenta numa página
 * velha pode pedir um arquivo que não existe mais e deixar a tela vazia.
 * Recarregar resolve, e o endereço já é o da ferramenta escolhida. O intervalo
 * evita recarregar sem parar quando o motivo é outro, como falta de internet. */
export function reloadOnMissingFile(reload: () => void = () => window.location.reload()) {
  window.addEventListener('vite:preloadError', () => {
    try {
      const last = Number(sessionStorage.getItem(RELOAD_KEY));
      if (Date.now() - last < RELOAD_INTERVAL_MS) return;
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    } catch {
      return; // sem armazenamento não dá para evitar a repetição
    }
    reload();
  });
}
