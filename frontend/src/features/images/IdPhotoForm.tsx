import { useEffect, useRef, useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { canvasToBlob } from '../../utils/canvasToBlob';
import { downloadBlob } from '../../utils/downloadBlob';
import { drawPhoto, drawSheet, layoutSheet, PAPERS, PRINT_DPI, type PaperId, type PhotoSizeId } from '../../utils/idPhotoSheet';
import { withJpegDensity } from '../../utils/jpegDensity';
import { loadImageFile } from '../../utils/loadImageFile';
import '../utils/local-tool-shared.css';
import './local-image-tools.css';

const TEXT = {
  pt: {
    heading: 'Foto 3x4 para imprimir',
    fileLabel: 'Foto',
    size: 'Tamanho da foto',
    sizes: { '3x4': '3 × 4 cm (documentos)', '5x7': '5 × 7 cm (vistos)', '2x2': '5,1 × 5,1 cm (visto dos EUA)' },
    paper: 'Papel',
    papers: { '10x15': '10 × 15 cm (papel de foto)', a4: 'A4' },
    zoom: 'Aproximar',
    x: 'Esquerda ou direita',
    y: 'Cima ou baixo',
    preview: 'Prévia da foto recortada',
    submit: 'Montar folha',
    sheet: 'Folha pronta para imprimir',
    count: (count: number) => `${count} ${count === 1 ? 'foto' : 'fotos'} na folha`,
    jpg: 'Baixar JPG',
    pdf: 'Baixar PDF',
    fileName: 'fotos',
    error: 'Não foi possível abrir esta foto. Use JPG, PNG ou WebP.',
    hint: 'Feito no seu navegador: a foto não é enviada. Imprima em "tamanho real" ou 100%, sem ajustar à página. Cada órgão tem regras próprias de fundo, data e enquadramento: confira antes de imprimir.',
  },
  en: {
    heading: 'ID photo sheet',
    fileLabel: 'Photo',
    size: 'Photo size',
    sizes: { '3x4': '3 × 4 cm (Brazilian documents)', '5x7': '5 × 7 cm (visas)', '2x2': '2 × 2 in (US visa)' },
    paper: 'Paper',
    papers: { '10x15': '10 × 15 cm (photo paper)', a4: 'A4' },
    zoom: 'Zoom',
    x: 'Left or right',
    y: 'Up or down',
    preview: 'Preview of the cropped photo',
    submit: 'Create sheet',
    sheet: 'Sheet ready to print',
    count: (count: number) => `${count} ${count === 1 ? 'photo' : 'photos'} on the sheet`,
    jpg: 'Download JPG',
    pdf: 'Download PDF',
    fileName: 'photos',
    error: 'Could not open this photo. Use JPG, PNG or WebP.',
    hint: 'Done in your browser: the photo is not uploaded. Print at "actual size" or 100%, without fitting to page. Each authority has its own rules for background, date and framing: check them before printing.',
  },
};

const CENTERED = { zoom: 1, x: 50, y: 50 };

export function IdPhotoForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const previewRef = useRef<HTMLCanvasElement>(null);
  const [fileName, setFileName] = useState<string>();
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [size, setSize] = useState<PhotoSizeId>('3x4');
  const [paper, setPaper] = useState<PaperId>('10x15');
  const [position, setPosition] = useState(CENTERED);
  const [sheet, setSheet] = useState<{ blob: Blob; url: string } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (image && previewRef.current) drawPhoto(previewRef.current, image, size, position);
  }, [image, size, position]);
  useEffect(() => () => { if (sheet) URL.revokeObjectURL(sheet.url); }, [sheet]);
  useEffect(() => () => { if (image) URL.revokeObjectURL(image.src); }, [image]);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setFileName(file?.name);
    setImage(null);
    setSheet(null);
    setFailed(false);
    setPosition(CENTERED);
    if (!file) return;
    try {
      setImage(await loadImageFile(file));
    } catch {
      setFailed(true);
    }
  }

  async function handleSubmit() {
    if (!previewRef.current) return;
    try {
      const canvas = drawSheet(previewRef.current, size, paper);
      const blob = await withJpegDensity(await canvasToBlob(canvas, 'image/jpeg', 0.95), PRINT_DPI);
      setSheet({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setFailed(true);
    }
  }

  async function handlePdf() {
    if (!sheet) return;
    try {
      const { imageToPdf } = await import('../../utils/imageToPdf');
      downloadBlob(await imageToPdf(sheet.blob, PAPERS[paper].width, PAPERS[paper].height), `${t.fileName}.pdf`);
    } catch {
      setFailed(true);
    }
  }

  const slider = (name: keyof typeof CENTERED, min: number, max: number, step: number) => (
    <div>
      <label htmlFor={`id-photo-${name}`}>{t[name]}</label>
      <input
        id={`id-photo-${name}`}
        type="range"
        min={min}
        max={max}
        step={step}
        value={position[name]}
        onChange={(event) => {
          setPosition({ ...position, [name]: Number(event.target.value) });
          setSheet(null);
        }}
      />
    </div>
  );

  return (
    <section className="local-tool-form">
      <h3>{t.heading}</h3>
      <FileDropZone id="id-photo-file" srLabel={t.fileLabel} accept="image/jpeg,image/png,image/webp" selectedLabel={fileName} onChange={handleFileChange} />
      <label htmlFor="id-photo-size">{t.size}</label>
      <select id="id-photo-size" value={size} onChange={(event) => { setSize(event.target.value as PhotoSizeId); setSheet(null); }}>
        {Object.entries(t.sizes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <label htmlFor="id-photo-paper">{t.paper}</label>
      <select id="id-photo-paper" value={paper} onChange={(event) => { setPaper(event.target.value as PaperId); setSheet(null); }}>
        {Object.entries(t.papers).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>

      {failed && <p className="error" role="alert">{t.error}</p>}

      {image && (
        <>
          <canvas ref={previewRef} className="id-photo-preview" role="img" aria-label={t.preview} />
          {slider('zoom', 1, 4, 0.05)}
          {slider('x', 0, 100, 1)}
          {slider('y', 0, 100, 1)}
          <div className="local-tool-actions">
            <button type="button" onClick={handleSubmit}>{t.submit}</button>
          </div>
        </>
      )}

      {sheet && (
        <div className="result" aria-live="polite">
          <img className="id-photo-sheet" src={sheet.url} alt={t.sheet} />
          <p>{t.count(layoutSheet(size, paper).length)}</p>
          <div className="local-tool-actions">
            <button type="button" onClick={() => downloadBlob(sheet.blob, `${t.fileName}.jpg`)}>{t.jpg}</button>
            <button type="button" onClick={handlePdf}>{t.pdf}</button>
          </div>
        </div>
      )}
      <p className="hint">{t.hint}</p>
    </section>
  );
}
