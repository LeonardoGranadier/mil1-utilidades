import { useEffect, useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { enqueueSoundSticker, getSoundStickerJobStatus, getSoundStickerResult } from '../../services/video';
import { downloadBlob } from '../../utils/downloadBlob';
import { parseNumberInput } from '../../utils/normalizeNumberInput';
import { createSquareImage } from '../../utils/squareImage';
import type { StickerFit } from '../../utils/stickerImage';
import '../utils/local-tool-shared.css';
import '../images/local-image-tools.css';

const DURATIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

const TEXT = {
  pt: {
    heading: 'Figurinha com som',
    notice: 'O WhatsApp ainda está liberando as figurinhas com som aos poucos. Aqui você cria o vídeo curto; a figurinha é feita dentro do WhatsApp, e só para quem já recebeu a novidade.',
    image: 'Imagem',
    audio: 'Áudio (MP3, WAV, OGG ou FLAC)',
    listen: 'Ouvir o áudio para achar o trecho',
    fit: 'Enquadramento',
    fits: { contain: 'Mostrar a imagem inteira', cover: 'Preencher o quadrado (corta as sobras)' },
    start: 'Começar em (segundos)',
    duration: 'Duração',
    seconds: (value: number) => `${value} ${value === 1 ? 'segundo' : 'segundos'}`,
    submit: 'Criar vídeo da figurinha',
    busy: 'Criando…',
    preview: 'Prévia do vídeo com som',
    download: 'Baixar vídeo',
    next: 'Agora, no WhatsApp:',
    steps: ['Abra uma conversa e toque no ícone de figurinhas.', 'Escolha Criar e selecione este vídeo na galeria.', 'Confira se a opção de som aparece e envie.'],
    fileName: 'figurinha-com-som',
    errors: { start: 'O início deve ser um número de segundos a partir de 0.', image: 'Não foi possível abrir esta imagem. Use JPG, PNG ou WebP.', unknown: 'Não foi possível criar o vídeo.' },
    hint: 'A imagem e o áudio são enviados para o servidor e apagados depois do processamento. Use só sons que você tem direito de usar.',
  },
  en: {
    heading: 'Sticker with sound',
    notice: 'WhatsApp is still rolling out stickers with sound. Here you create the short video; the sticker itself is made inside WhatsApp, only for people who already have the feature.',
    image: 'Image',
    audio: 'Audio (MP3, WAV, OGG or FLAC)',
    listen: 'Listen to the audio to find the part you want',
    fit: 'Framing',
    fits: { contain: 'Show the whole image', cover: 'Fill the square (crops the rest)' },
    start: 'Start at (seconds)',
    duration: 'Length',
    seconds: (value: number) => `${value} ${value === 1 ? 'second' : 'seconds'}`,
    submit: 'Create sticker video',
    busy: 'Creating…',
    preview: 'Preview of the video with sound',
    download: 'Download video',
    next: 'Now, in WhatsApp:',
    steps: ['Open a chat and tap the sticker icon.', 'Choose Create and pick this video from your gallery.', 'Check that the sound option appears, then send.'],
    fileName: 'sticker-with-sound',
    errors: { start: 'The start must be a number of seconds, 0 or more.', image: 'Could not open this image. Use JPG, PNG or WebP.', unknown: 'Could not create the video.' },
    hint: 'The image and the audio are sent to the server and deleted after processing. Only use sounds you have the right to use.',
  },
};

interface WithUrl<T extends Blob> {
  file: T;
  url: string;
}

const withUrl = <T extends Blob>(file: T): WithUrl<T> => ({ file, url: URL.createObjectURL(file) });

export function SoundStickerForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [image, setImage] = useState<File | null>(null);
  const [audio, setAudio] = useState<WithUrl<File> | null>(null);
  const [fit, setFit] = useState<StickerFit>('contain');
  const [start, setStart] = useState('0');
  const [duration, setDuration] = useState(5);
  const [busy, setBusy] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [result, setResult] = useState<WithUrl<Blob> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => { if (audio) URL.revokeObjectURL(audio.url); }, [audio]);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  function fail(message: string) {
    setError(message);
    setBusy(false);
  }
  const messageOf = (caught: unknown) => (caught instanceof Error ? caught.message : t.errors.unknown);

  useJobStatusPolling(
    jobId,
    getSoundStickerJobStatus,
    async () => {
      try {
        setResult(withUrl(await getSoundStickerResult(jobId!)));
        setBusy(false);
      } catch (caught) {
        fail(messageOf(caught));
      }
    },
    fail,
  );

  function reset() {
    setResult(null);
    setError(null);
    setJobId(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!image || !audio) return;
    reset();
    const startSeconds = parseNumberInput(start || '0');
    if (!(startSeconds >= 0)) return fail(t.errors.start);
    setBusy(true);
    let square: File;
    try {
      square = await createSquareImage(image, fit);
    } catch {
      return fail(t.errors.image);
    }
    try {
      setJobId((await enqueueSoundSticker(square, audio.file, startSeconds, duration)).jobId);
    } catch (caught) {
      fail(messageOf(caught));
    }
  }

  return (
    <section className="local-tool-form">
      <h3>{t.heading}</h3>
      <p>{t.notice}</p>
      <form onSubmit={handleSubmit} noValidate>
        <p>{t.image}</p>
        <FileDropZone id="sound-sticker-image" srLabel={t.image} accept="image/jpeg,image/png,image/webp" disabled={busy} selectedLabel={image?.name}
          onChange={(event) => { setImage(event.target.files?.[0] ?? null); reset(); }} />
        <p>{t.audio}</p>
        <FileDropZone id="sound-sticker-audio" srLabel={t.audio} accept="audio/mpeg,audio/wav,audio/ogg,audio/flac,.mp3,.wav,.ogg,.opus,.flac" disabled={busy} selectedLabel={audio?.file.name}
          onChange={(event) => { const file = event.target.files?.[0]; setAudio(file ? withUrl(file) : null); reset(); }} />
        {audio && <audio className="sound-sticker-audio" controls src={audio.url} aria-label={t.listen} />}

        <div className="local-tool-row">
          <div>
            <label htmlFor="sound-sticker-start">{t.start}</label>
            <input id="sound-sticker-start" type="text" inputMode="decimal" value={start} disabled={busy} onChange={(event) => { setStart(event.target.value); reset(); }} />
          </div>
          <div>
            <label htmlFor="sound-sticker-duration">{t.duration}</label>
            <select id="sound-sticker-duration" value={duration} disabled={busy} onChange={(event) => { setDuration(Number(event.target.value)); reset(); }}>
              {DURATIONS.map((value) => <option key={value} value={value}>{t.seconds(value)}</option>)}
            </select>
          </div>
        </div>
        <label htmlFor="sound-sticker-fit">{t.fit}</label>
        <select id="sound-sticker-fit" value={fit} disabled={busy} onChange={(event) => { setFit(event.target.value as StickerFit); reset(); }}>
          <option value="contain">{t.fits.contain}</option>
          <option value="cover">{t.fits.cover}</option>
        </select>
        <div className="local-tool-actions">
          <button type="submit" disabled={!image || !audio || busy}>{busy ? t.busy : t.submit}</button>
        </div>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      {result && (
        <div className="result" aria-live="polite">
          <video className="sound-sticker-video" controls playsInline src={result.url} aria-label={t.preview} />
          <div className="local-tool-actions">
            <button type="button" onClick={() => downloadBlob(result.file, `${t.fileName}.mp4`)}>{t.download}</button>
          </div>
          <p><strong>{t.next}</strong></p>
          <ol className="sound-sticker-steps">{t.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        </div>
      )}
      <p className="hint">{t.hint}</p>
    </section>
  );
}
