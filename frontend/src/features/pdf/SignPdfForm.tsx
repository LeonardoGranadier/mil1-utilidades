import { useEffect, useRef, useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { downloadBlob } from '../../utils/downloadBlob';
import { openPdf, renderPdfPage, type PDFDocumentProxy } from '../../utils/renderPdfPage';
import { ProtectedPdfError, signPdf } from '../../utils/signPdf';
import { SignaturePad, type Signature } from './SignaturePad';
import '../utils/local-tool-shared.css';
import '../images/local-image-tools.css';

const TEXT = {
  pt: {
    heading: 'Assinar PDF',
    fileLabel: 'PDF',
    draw: 'Desenhe sua assinatura com o dedo ou o mouse',
    clear: 'Apagar e refazer',
    page: 'Página',
    of: (total: number) => `de ${total}`,
    place: 'Toque na página onde a assinatura deve ficar, ou use os controles',
    pageAlt: 'Página do PDF',
    x: 'Esquerda ou direita',
    y: 'Cima ou baixo',
    size: 'Tamanho',
    submit: 'Assinar e baixar',
    busy: 'Assinando…',
    done: 'Pronto: o PDF assinado foi baixado.',
    fileName: 'assinado',
    errors: {
      open: 'Não foi possível abrir este PDF. Confira se o arquivo não está corrompido.',
      protected: 'Este PDF tem senha ou proteção. Use antes a ferramenta Desbloquear PDF.',
      sign: 'Não foi possível assinar este PDF.',
    },
    hint: 'Feito no seu navegador: nem o PDF nem a assinatura são enviados. Esta é a imagem da sua assinatura, não uma assinatura digital com certificado (gov.br ou ICP-Brasil).',
  },
  en: {
    heading: 'Sign PDF',
    fileLabel: 'PDF',
    draw: 'Draw your signature with your finger or mouse',
    clear: 'Clear and redo',
    page: 'Page',
    of: (total: number) => `of ${total}`,
    place: 'Tap the page where the signature should go, or use the controls',
    pageAlt: 'PDF page',
    x: 'Left or right',
    y: 'Up or down',
    size: 'Size',
    submit: 'Sign and download',
    busy: 'Signing…',
    done: 'Done: the signed PDF was downloaded.',
    fileName: 'signed',
    errors: {
      open: 'Could not open this PDF. Check that the file is not corrupted.',
      protected: 'This PDF has a password or protection. Use the Unlock PDF tool first.',
      sign: 'Could not sign this PDF.',
    },
    hint: 'Done in your browser: neither the PDF nor the signature is uploaded. This is an image of your signature, not a certificate-based digital signature.',
  },
};

type ErrorCode = keyof (typeof TEXT)['pt']['errors'];
const RENDER_WIDTH = 1000;
const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), Math.max(max, 0));

export function SignPdfForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const pageRef = useRef<HTMLDivElement>(null);
  const [fileName, setFileName] = useState<string>();
  const [pdf, setPdf] = useState<{ bytes: ArrayBuffer; doc: PDFDocumentProxy } | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  /** Altura dividida pela largura da página na tela. */
  const [pageRatio, setPageRatio] = useState<number | null>(null);
  const [signature, setSignature] = useState<Signature | null>(null);
  // Centro da assinatura e largura, em porcentagem da página.
  const [place, setPlace] = useState({ x: 70, y: 85, size: 30 });
  const [status, setStatus] = useState<'idle' | 'busy' | 'done'>('idle');
  const [error, setError] = useState<ErrorCode | null>(null);

  useEffect(() => () => { void pdf?.doc.loadingTask.destroy(); }, [pdf]);

  useEffect(() => {
    if (!pdf) return;
    let current = true;
    renderPdfPage(pdf.doc, pageNumber, RENDER_WIDTH).then(
      (canvas) => {
        if (!current) return;
        pageRef.current?.querySelector('canvas')?.remove();
        pageRef.current?.prepend(canvas);
        setPageRatio(canvas.height / canvas.width);
      },
      () => current && setError('open'),
    );
    return () => { current = false; };
  }, [pdf, pageNumber]);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setFileName(file?.name);
    setPdf(null);
    setPageRatio(null);
    setPageNumber(1);
    setError(null);
    setStatus('idle');
    if (!file) return;
    try {
      const bytes = await file.arrayBuffer();
      setPdf({ bytes, doc: await openPdf(bytes) });
    } catch (caught) {
      setError(caught instanceof Error && caught.name === 'PasswordException' ? 'protected' : 'open');
    }
  }

  function update(change: Partial<typeof place>) {
    setPlace({ ...place, ...change });
    setStatus('idle');
  }

  const width = place.size / 100;
  const height = signature && pageRatio ? width / signature.ratio / pageRatio : 0;
  const rect = { x: clamp(place.x / 100 - width / 2, 1 - width), y: clamp(place.y / 100 - height / 2, 1 - height), width, height };

  async function handleSign() {
    if (!pdf || !signature) return;
    setStatus('busy');
    setError(null);
    try {
      downloadBlob(await signPdf(pdf.bytes, signature.url, pageNumber - 1, rect), `${t.fileName}.pdf`);
      setStatus('done');
    } catch (caught) {
      setError(caught instanceof ProtectedPdfError ? 'protected' : 'sign');
      setStatus('idle');
    }
  }

  const slider = (name: keyof typeof place, min: number, max: number) => (
    <div>
      <label htmlFor={`sign-${name}`}>{t[name]}</label>
      <input id={`sign-${name}`} type="range" min={min} max={max} value={place[name]} onChange={(event) => update({ [name]: Number(event.target.value) })} />
    </div>
  );
  const total = pdf?.doc.numPages ?? 0;

  return (
    <section className="local-tool-form">
      <h3>{t.heading}</h3>
      <FileDropZone id="sign-pdf-file" srLabel={t.fileLabel} accept="application/pdf,.pdf" selectedLabel={fileName} onChange={handleFileChange} />

      {error && <p className="error" role="alert">{t.errors[error]}</p>}

      {pdf && (
        <>
          <p>{t.draw}</p>
          <SignaturePad label={t.draw} clearLabel={t.clear} onChange={(value) => { setSignature(value); setStatus('idle'); }} />

          {total > 1 && (
            <>
              <label htmlFor="sign-page">{t.page} ({t.of(total)})</label>
              <select id="sign-page" value={pageNumber} onChange={(event) => { setPageNumber(Number(event.target.value)); setStatus('idle'); }}>
                {Array.from({ length: total }, (_, index) => <option key={index} value={index + 1}>{index + 1}</option>)}
              </select>
            </>
          )}

          {signature && <p>{t.place}</p>}
          <div
            ref={pageRef}
            className="sign-page"
            role="img"
            aria-label={`${t.pageAlt} ${pageNumber}`}
            onClick={(event) => {
              const box = event.currentTarget.getBoundingClientRect();
              update({ x: ((event.clientX - box.left) / box.width) * 100, y: ((event.clientY - box.top) / box.height) * 100 });
            }}
          >
            {signature && pageRatio && (
              <img
                src={signature.url}
                alt=""
                style={{ left: `${rect.x * 100}%`, top: `${rect.y * 100}%`, width: `${rect.width * 100}%`, height: `${rect.height * 100}%` }}
              />
            )}
          </div>

          {signature && (
            <>
              {slider('x', 0, 100)}
              {slider('y', 0, 100)}
              {slider('size', 5, 80)}
            </>
          )}
          <div className="local-tool-actions">
            <button type="button" disabled={!signature || !pageRatio || status === 'busy'} onClick={handleSign}>
              {status === 'busy' ? t.busy : t.submit}
            </button>
          </div>
          {status === 'done' && <p aria-live="polite">{t.done}</p>}
        </>
      )}
      <p className="hint">{t.hint}</p>
    </section>
  );
}
