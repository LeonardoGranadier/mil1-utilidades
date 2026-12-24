import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { extensionForMimeType } from '../../utils/canvasToBlob';
import { downloadBlob } from '../../utils/downloadBlob';
import { cleanImageMetadata, type CleanedImage } from '../../utils/imageMetadata';
import '../utils/local-tool-shared.css';

const TEXT = {
  pt: {
    heading: 'Remover dados ocultos da foto',
    fileLabel: 'Foto',
    location: 'Localização (GPS)',
    camera: 'Aparelho',
    date: 'Data da foto',
    found: 'encontrada',
    none: 'não encontrado',
    clean: 'Nenhum dado oculto encontrado: a foto já estava limpa.',
    removed: 'Pronto. Todos os dados ocultos foram removidos.',
    download: 'Baixar foto limpa',
    fileName: 'foto-limpa',
    error: 'Não foi possível ler esta foto. Use JPG, PNG ou WebP. Foto do iPhone (HEIC) precisa ser convertida para JPG antes.',
    hint: 'Feito no seu navegador: a foto não é enviada. A imagem não perde qualidade. O que aparece na própria foto, como placas e rostos, continua visível.',
  },
  en: {
    heading: 'Remove hidden photo data',
    fileLabel: 'Photo',
    location: 'Location (GPS)',
    camera: 'Device',
    date: 'Photo date',
    found: 'found',
    none: 'not found',
    clean: 'No hidden data found: the photo was already clean.',
    removed: 'Done. All hidden data was removed.',
    download: 'Download clean photo',
    fileName: 'clean-photo',
    error: 'Could not read this photo. Use JPG, PNG or WebP. iPhone photos (HEIC) must be converted to JPG first.',
    hint: 'Done in your browser: the photo is not uploaded. The image does not lose quality. Anything visible in the photo itself, such as plates and faces, stays visible.',
  },
};

/** "2026:12:24 10:30:00" → "24/12/2026 10:30". */
function formatTakenAt(raw: string, language: 'pt' | 'en'): string {
  const match = /^(\d{4}):(\d{2}):(\d{2}) (\d{2}:\d{2})/.exec(raw);
  if (!match) return raw;
  const [, year, month, day, time] = match;
  return language === 'pt' ? `${day}/${month}/${year} ${time}` : `${year}-${month}-${day} ${time}`;
}

export function RemoveMetadataForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [fileName, setFileName] = useState<string>();
  const [result, setResult] = useState<CleanedImage | null>(null);
  const [failed, setFailed] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setResult(null);
    setFailed(false);
    setFileName(file?.name);
    if (!file) return;
    try {
      setResult(cleanImageMetadata(new Uint8Array(await file.arrayBuffer())));
    } catch {
      setFailed(true);
    }
  }

  return (
    <section className="local-tool-form">
      <h3>{t.heading}</h3>
      <FileDropZone id="remove-metadata-file" srLabel={t.fileLabel} accept="image/jpeg,image/png,image/webp" selectedLabel={fileName} onChange={handleFileChange} />

      {failed && <p className="error" role="alert">{t.error}</p>}

      {result && (
        <div className="result" aria-live="polite">
          <p><strong>{result.removedBytes === 0 ? t.clean : t.removed}</strong></p>
          <p>{t.location}: {result.found.hasLocation ? t.found : t.none}</p>
          <p>{t.camera}: {result.found.camera ?? t.none}</p>
          <p>{t.date}: {result.found.takenAt ? formatTakenAt(result.found.takenAt, language) : t.none}</p>
          <div className="local-tool-actions">
            <button
              type="button"
              onClick={() => downloadBlob(new Blob([result.bytes], { type: result.type }), `${t.fileName}.${extensionForMimeType(result.type)}`)}
            >
              {t.download}
            </button>
          </div>
        </div>
      )}
      <p className="hint">{t.hint}</p>
    </section>
  );
}
