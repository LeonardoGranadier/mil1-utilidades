import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import {
  buildMediaDownloadResultUrl,
  enqueueMediaDownload,
  getMediaDownloadInfo,
  getMediaDownloadSites,
  getMediaDownloadStatus,
  type MediaDownloadType,
  type MediaInfo,
} from '../../services/mediaDownload';
import { formatDuration } from '../../utils/formatDuration';
import './DownloadFromUrlForm.css';

// Duas etapas (ADR-070): primeiro lê o link (título, duração, miniatura e
// resoluções reais), depois baixa na resolução escolhida.
type InfoState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'ready'; url: string; info: MediaInfo }
  | { phase: 'error'; message: string };

type DownloadState =
  | { phase: 'idle' }
  | { phase: 'submitting' }
  | { phase: 'processing' }
  | { phase: 'success'; resultUrl: string }
  | { phase: 'error'; message: string };

// Texto do formulário (molde do ADR-068). Mensagens de erro do backend
// ("Site não suportado...", "Vídeo longo demais...") continuam em PT, mesma
// limitação já registrada no ADR-068.
const TEXT = {
  pt: {
    heading: 'Baixar vídeo por link',
    urlLabel: 'Link do vídeo',
    placeholder: 'https://archive.org/details/...',
    check: 'Ver opções',
    checking: 'Lendo o link…',
    thumbnailAlt: 'Miniatura do vídeo',
    untitled: 'Sem título',
    typeLegend: 'O que baixar',
    video: 'Vídeo (com som)',
    audio: 'Só o áudio (MP3)',
    qualityLabel: 'Resolução',
    noVideo: 'Este link não tem versão de vídeo até 1080p. Dá para baixar só o áudio.',
    submitting: 'Enviando…',
    processing: 'Baixando…',
    submit: 'Baixar',
    progress: (value: number) => `Baixando no servidor: ${Math.round(value)}%`,
    waiting: 'Na fila…',
    ready: 'Pronto! O arquivo fica disponível por 60 minutos.',
    save: 'Salvar arquivo',
    sites: (domains: string) => `Sites aceitos: ${domains}.`,
    sitesFallback: 'Sites aceitos: Internet Archive e Wikimedia Commons.',
    limits: 'Até 30 minutos, 500 MB e 1080p. O vídeo vem no formato original do site e sempre com som.',
    rights: 'Só funciona com sites que oferecem o download oficialmente. Respeite a licença de cada obra.',
    unknownError: 'Erro desconhecido',
  },
  en: {
    heading: 'Download video from link',
    urlLabel: 'Video link',
    placeholder: 'https://archive.org/details/...',
    check: 'See options',
    checking: 'Reading the link…',
    thumbnailAlt: 'Video thumbnail',
    untitled: 'Untitled',
    typeLegend: 'What to download',
    video: 'Video (with sound)',
    audio: 'Audio only (MP3)',
    qualityLabel: 'Resolution',
    noVideo: 'This link has no video version up to 1080p. You can download just the audio.',
    submitting: 'Sending…',
    processing: 'Downloading…',
    submit: 'Download',
    progress: (value: number) => `Downloading on the server: ${Math.round(value)}%`,
    waiting: 'Queued…',
    ready: 'Done! The file stays available for 60 minutes.',
    save: 'Save file',
    sites: (domains: string) => `Supported sites: ${domains}.`,
    sitesFallback: 'Supported sites: Internet Archive and Wikimedia Commons.',
    limits: 'Up to 30 minutes, 500 MB and 1080p. Video comes in the site’s original format, always with sound.',
    rights: 'Only works with sites that officially offer the download. Respect each work’s license.',
    unknownError: 'Unknown error',
  },
};

export function DownloadFromUrlForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [url, setUrl] = useState('');
  const [infoState, setInfoState] = useState<InfoState>({ phase: 'idle' });
  const [mediaType, setMediaType] = useState<MediaDownloadType>('video');
  const [height, setHeight] = useState<number | null>(null);
  const [downloadState, setDownloadState] = useState<DownloadState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [domains, setDomains] = useState<string[] | null>(null);

  // Lista de sites vem do próprio media-api (fonte única, ADR-070); se a
  // consulta falhar, o texto fixo de fallback cobre.
  useEffect(() => {
    let cancelled = false;
    getMediaDownloadSites()
      .then((result) => {
        if (!cancelled) {
          setDomains(result.domains);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Estável (useCallback): o hook reinicia o polling se a função mudar.
  const fetchStatus = useCallback(async (id: string) => {
    const status = await getMediaDownloadStatus(id);
    setProgress(typeof status.progress === 'number' ? status.progress : null);
    return status;
  }, []);

  useJobStatusPolling(
    jobId,
    fetchStatus,
    () => setDownloadState({ phase: 'success', resultUrl: buildMediaDownloadResultUrl(jobId!) }),
    (message) => setDownloadState({ phase: 'error', message }),
  );

  function handleUrlChange(value: string) {
    setUrl(value);
    // Link novo: as opções lidas do anterior não valem mais.
    if (infoState.phase !== 'idle') {
      setInfoState({ phase: 'idle' });
      setDownloadState({ phase: 'idle' });
      setJobId(null);
    }
  }

  async function handleCheck(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = url.trim();
    setInfoState({ phase: 'loading' });
    setDownloadState({ phase: 'idle' });
    setJobId(null);

    try {
      const info = await getMediaDownloadInfo(trimmed);
      const best = info.availableHeights.length > 0 ? Math.max(...info.availableHeights) : null;
      setHeight(best);
      setMediaType(best === null ? 'audio' : 'video');
      setInfoState({ phase: 'ready', url: trimmed, info });
    } catch (error) {
      setInfoState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  async function handleDownload() {
    if (infoState.phase !== 'ready') {
      return;
    }
    setDownloadState({ phase: 'submitting' });
    setJobId(null);
    setProgress(null);

    try {
      const { jobId: newJobId } = await enqueueMediaDownload(
        infoState.url,
        mediaType,
        mediaType === 'video' && height !== null ? height : undefined,
      );
      setJobId(newJobId);
      setDownloadState({ phase: 'processing' });
    } catch (error) {
      setDownloadState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isDownloading = downloadState.phase === 'submitting' || downloadState.phase === 'processing';
  const isBusy = infoState.phase === 'loading' || isDownloading;
  const heightsDesc = infoState.phase === 'ready' ? [...infoState.info.availableHeights].sort((a, b) => b - a) : [];

  return (
    <section className="download-from-url-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleCheck}>
        <label htmlFor="download-url" className="sr-only">
          {t.urlLabel}
        </label>
        <input
          id="download-url"
          type="url"
          required
          placeholder={t.placeholder}
          value={url}
          disabled={isBusy}
          onChange={(event) => handleUrlChange(event.target.value)}
        />
        {infoState.phase !== 'ready' && (
          <button type="submit" disabled={!url.trim() || isBusy}>
            {infoState.phase === 'loading' ? t.checking : t.check}
          </button>
        )}
      </form>

      {infoState.phase === 'error' && <p className="error">{infoState.message}</p>}

      {infoState.phase === 'ready' && (
        <div className="media-card">
          <div className="media-summary">
            {infoState.info.thumbnail && (
              <img src={infoState.info.thumbnail} alt={t.thumbnailAlt} referrerPolicy="no-referrer" />
            )}
            <div>
              <p className="media-title">{infoState.info.title ?? t.untitled}</p>
              <p className="media-meta">
                {[infoState.info.uploader, infoState.info.duration !== null ? formatDuration(infoState.info.duration) : null]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          </div>

          <div className="options">
            <fieldset disabled={isDownloading}>
              <legend className="sr-only">{t.typeLegend}</legend>
              <label>
                <input
                  type="radio"
                  name="download-type"
                  checked={mediaType === 'video'}
                  disabled={heightsDesc.length === 0}
                  onChange={() => setMediaType('video')}
                />
                {t.video}
              </label>
              <label>
                <input type="radio" name="download-type" checked={mediaType === 'audio'} onChange={() => setMediaType('audio')} />
                {t.audio}
              </label>
            </fieldset>

            {mediaType === 'video' && heightsDesc.length > 0 && (
              <label className="quality">
                {t.qualityLabel}
                <select value={height ?? ''} disabled={isDownloading} onChange={(event) => setHeight(Number(event.target.value))}>
                  {heightsDesc.map((value) => (
                    <option key={value} value={value}>
                      {value}p
                    </option>
                  ))}
                </select>
              </label>
            )}

            <button type="button" disabled={isDownloading} onClick={handleDownload}>
              {downloadState.phase === 'submitting' ? t.submitting : downloadState.phase === 'processing' ? t.processing : t.submit}
            </button>
          </div>

          {heightsDesc.length === 0 && <p className="hint">{t.noVideo}</p>}
        </div>
      )}

      <p className="hint">{domains && domains.length > 0 ? t.sites(domains.join(', ')) : t.sitesFallback}</p>
      <p className="hint">{t.limits}</p>
      <p className="hint">{t.rights}</p>

      {downloadState.phase === 'processing' && (
        <div className="progress" role="status">
          <progress max={100} value={progress ?? undefined} />
          <span>{progress === null ? t.waiting : t.progress(progress)}</span>
        </div>
      )}

      {downloadState.phase === 'error' && <p className="error">{downloadState.message}</p>}

      {downloadState.phase === 'success' && (
        <div className="result">
          <p>{t.ready}</p>
          <a className="save-link" href={downloadState.resultUrl} download>
            {t.save}
          </a>
        </div>
      )}
    </section>
  );
}
