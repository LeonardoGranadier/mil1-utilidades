// Build "legacy": o padrão do pdf.js exige navegador muito recente, e boa
// parte das visitas vem de celular antigo.
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';
// `?worker` faz o Vite gerar um arquivo .js: o nginx da produção pode não
// servir .mjs com o tipo certo, e o navegador recusaria o worker.
import PdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker';

export type { PDFDocumentProxy };

export async function openPdf(bytes: ArrayBuffer): Promise<PDFDocumentProxy> {
  GlobalWorkerOptions.workerPort ??= new PdfWorker();
  // O pdf.js transfere o buffer para o worker; a cópia preserva o original.
  return getDocument({ data: new Uint8Array(bytes.slice(0)) }).promise;
}

/** Desenha a página num canvas novo, para duas trocas rápidas não disputarem o mesmo. */
export async function renderPdfPage(doc: PDFDocumentProxy, pageNumber: number, width: number): Promise<HTMLCanvasElement> {
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  await page.render({ canvas, viewport }).promise;
  return canvas;
}
