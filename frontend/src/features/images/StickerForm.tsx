import { useEffect, useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { downloadBlob } from '../../utils/downloadBlob';
import { createSticker, StickerError, type StickerFit } from '../../utils/stickerImage';
import '../utils/local-tool-shared.css';
import './local-image-tools.css';

const TEXT = {
  pt: {
    heading: 'Figurinha para WhatsApp',
    fileLabel: 'Imagem',
    fit: 'Enquadramento',
    fits: { contain: 'Mostrar a imagem inteira', cover: 'Preencher o quadrado (corta as sobras)' },
    submit: 'Criar figurinha',
    busy: 'Criando…',
    alt: 'Figurinha pronta',
    download: 'Baixar figurinha',
    fileName: 'figurinha',
    errors: {
      unsupported: 'Este navegador não cria arquivos WebP. Tente no Chrome, no Edge ou no Firefox.',
      'too-large': 'A imagem tem detalhes demais para o limite de 100 KB do WhatsApp. Tente uma mais simples.',
      unknown: 'Não foi possível abrir esta imagem. Use JPG, PNG ou WebP.',
    },
    hint: 'Feito no seu navegador: a imagem não é enviada. O arquivo sai no formato das figurinhas (WebP, 512 × 512, até 100 KB). Para fundo transparente, use antes a ferramenta Remover fundo de imagem.',
  },
  en: {
    heading: 'WhatsApp sticker',
    fileLabel: 'Image',
    fit: 'Framing',
    fits: { contain: 'Show the whole image', cover: 'Fill the square (crops the rest)' },
    submit: 'Create sticker',
    busy: 'Creating…',
    alt: 'Finished sticker',
    download: 'Download sticker',
    fileName: 'sticker',
    errors: {
      unsupported: 'This browser cannot create WebP files. Try Chrome, Edge or Firefox.',
      'too-large': "The image has too much detail for WhatsApp's 100 KB limit. Try a simpler one.",
      unknown: 'Could not open this image. Use JPG, PNG or WebP.',
    },
    hint: 'Done in your browser: the image is not uploaded. The file uses the sticker format (WebP, 512 × 512, up to 100 KB). For a transparent background, use the Remove image background tool first.',
  },
};

export function StickerForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [fit, setFit] = useState<StickerFit>('contain');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; url: string } | null>(null);
  const [error, setError] = useState<keyof (typeof TEXT)['pt']['errors'] | null>(null);

  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  function reset() {
    setResult(null);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) return;
    reset();
    setBusy(true);
    try {
      const blob = await createSticker(file, fit);
      setResult({ blob, url: URL.createObjectURL(blob) });
    } catch (caught) {
      setError(caught instanceof StickerError ? caught.code : 'unknown');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="local-tool-form">
      <h3>{t.heading}</h3>
      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="sticker-file"
          srLabel={t.fileLabel}
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            reset();
          }}
        />
        <label htmlFor="sticker-fit">{t.fit}</label>
        <select id="sticker-fit" value={fit} disabled={busy} onChange={(event) => { setFit(event.target.value as StickerFit); reset(); }}>
          <option value="contain">{t.fits.contain}</option>
          <option value="cover">{t.fits.cover}</option>
        </select>
        <div className="local-tool-actions">
          <button type="submit" disabled={!file || busy}>{busy ? t.busy : t.submit}</button>
        </div>
      </form>

      {error && <p className="error" role="alert">{t.errors[error]}</p>}

      {result && (
        <div className="result" aria-live="polite">
          <img className="transparent-preview" src={result.url} alt={t.alt} />
          <p>512 × 512 · {Math.ceil(result.blob.size / 1024)} KB</p>
          <div className="local-tool-actions">
            <button type="button" onClick={() => downloadBlob(result.blob, `${t.fileName}.webp`)}>{t.download}</button>
          </div>
        </div>
      )}
      <p className="hint">{t.hint}</p>
    </section>
  );
}
