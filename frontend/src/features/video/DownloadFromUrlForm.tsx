import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import {
  buildMediaDownloadResultUrl,
  enqueueMediaDownload,
  getMediaDownloadSites,
  getMediaDownloadStatus,
  type MediaDownloadQuality,
  type MediaDownloadType,
} from '../../services/mediaDownload';
import './DownloadFromUrlForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'submitting' }
  | { phase: 'processing' }
  | { phase: 'success'; resultUrl: string }
  | { phase: 'error'; message: string };

type QualityChoice = 'best' | MediaDownloadQuality;

// Texto do formulário (molde do ADR-068). Mensagens de erro do backend
// ("Site não suportado...", "Vídeo longo demais...") continuam em PT, mesma
// limitação já registrada no ADR-068.
const TEXT = {
  pt: {
    heading: 'Baixar vídeo por link',
    urlLabel: 'Link do vídeo',
    placeholder: 'https://archive.org/details/...',
    typeLegend: 'O que baixar',
    video: 'Vídeo',
    audio: 'Só o áudio (MP3)',
    qualityLabel: 'Qualidade máxima',
    best: 'Melhor disponível (até 1080p)',
    submitting: 'Enviando…',
    processing: 'Baixando…',
    submit: 'Baixar',
    progress: (value: number) => `Baixando no servidor: ${Math.round(value)}%`,
    waiting: 'Na fila…',
    ready: 'Pronto! O arquivo fica disponível por 60 minutos.',
    save: 'Salvar arquivo',
    sites: (domains: string) => `Sites aceitos: ${domains}.`,
    sitesFallback: 'Sites aceitos: Internet Archive e Wikimedia Commons.',
    limits: 'Até 30 minutos e 500 MB. A qualidade é um limite: vem a melhor versão com áudio até ela, no formato original (MP4 ou WebM).',
    rights: 'Só funciona com sites que oferecem o download oficialmente. Respeite a licença de cada obra.',
    unknownError: 'Erro desconhecido',
  },
  en: {
    heading: 'Download video from link',
    urlLabel: 'Video link',
    placeholder: 'https://archive.org/details/...',
    typeLegend: 'What to download',
    video: 'Video',
    audio: 'Audio only (MP3)',
    qualityLabel: 'Maximum quality',
    best: 'Best available (up to 1080p)',
    submitting: 'Sending…',
    processing: 'Downloading…',
    submit: 'Download',
    progress: (value: number) => `Downloading on the server: ${Math.round(value)}%`,
    waiting: 'Queued…',
    ready: 'Done! The file stays available for 60 minutes.',
    save: 'Save file',
    sites: (domains: string) => `Supported sites: ${domains}.`,
    sitesFallback: 'Supported sites: Internet Archive and Wikimedia Commons.',
    limits: 'Up to 30 minutes and 500 MB. Quality is a ceiling: you get the best version with audio up to it, in its original format (MP4 or WebM).',
    rights: 'Only works with sites that officially offer the download. Respect each work’s license.',
    unknownError: 'Unknown error',
  },
};

export function DownloadFromUrlForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [url, setUrl] = useState('');
  const [mediaType, setMediaType] = useState<MediaDownloadType>('video');
  const [quality, setQuality] = useState<QualityChoice>('best');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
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
    () => setState({ phase: 'success', resultUrl: buildMediaDownloadResultUrl(jobId!) }),
    (message) => setState({ phase: 'error', message }),
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ phase: 'submitting' });
    setJobId(null);
    setProgress(null);

    try {
      const { jobId: newJobId } = await enqueueMediaDownload(
        url.trim(),
        mediaType,
        mediaType === 'video' && quality !== 'best' ? quality : undefined,
      );
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'submitting' || state.phase === 'processing';

  return (
    <section className="download-from-url-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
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
          onChange={(event) => setUrl(event.target.value)}
        />

        <div className="options">
          <fieldset disabled={isBusy}>
            <legend className="sr-only">{t.typeLegend}</legend>
            <label>
              <input type="radio" name="download-type" checked={mediaType === 'video'} onChange={() => setMediaType('video')} />
              {t.video}
            </label>
            <label>
              <input type="radio" name="download-type" checked={mediaType === 'audio'} onChange={() => setMediaType('audio')} />
              {t.audio}
            </label>
          </fieldset>

          {mediaType === 'video' && (
            <label className="quality">
              {t.qualityLabel}
              <select value={quality} disabled={isBusy} onChange={(event) => setQuality(event.target.value as QualityChoice)}>
                <option value="best">{t.best}</option>
                <option value="1080">1080p</option>
                <option value="720">720p</option>
                <option value="480">480p</option>
                <option value="360">360p</option>
              </select>
            </label>
          )}

          <button type="submit" disabled={!url.trim() || isBusy}>
            {state.phase === 'submitting' ? t.submitting : state.phase === 'processing' ? t.processing : t.submit}
          </button>
        </div>
      </form>

      <p className="hint">{domains && domains.length > 0 ? t.sites(domains.join(', ')) : t.sitesFallback}</p>
      <p className="hint">{t.limits}</p>
      <p className="hint">{t.rights}</p>

      {state.phase === 'processing' && (
        <div className="progress" role="status">
          <progress max={100} value={progress ?? undefined} />
          <span>{progress === null ? t.waiting : t.progress(progress)}</span>
        </div>
      )}

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <p>{t.ready}</p>
          <a className="save-link" href={state.resultUrl} download>
            {t.save}
          </a>
        </div>
      )}
    </section>
  );
}
