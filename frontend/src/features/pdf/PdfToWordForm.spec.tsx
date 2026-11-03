import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../../context/LanguageProvider';
import { enqueuePdfToWord, getPdfToWordJobStatus, getPdfToWordResult } from '../../services/pdf';
import { docxNameFor } from '../../utils/docxNameFor';
import { downloadBlob } from '../../utils/downloadBlob';
import { PdfToWordForm } from './PdfToWordForm';

vi.mock('../../services/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/pdf')>();
  return { ...actual, enqueuePdfToWord: vi.fn(), getPdfToWordJobStatus: vi.fn(), getPdfToWordResult: vi.fn() };
});
vi.mock('../../utils/downloadBlob', () => ({ downloadBlob: vi.fn() }));

const pdf = (name = 'Relatório final.pdf') => new File(['%PDF-'], name, { type: 'application/pdf' });
const OCR_NOTE = 'Este PDF é escaneado (as páginas são imagens). O texto foi reconhecido por OCR.';

describe('PdfToWordForm (ADR-093)', () => {
  afterEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('uploads, waits for the job and downloads the .docx with the PDF name, without a note for a text PDF', async () => {
    const docx = new Blob(['PK'], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    vi.mocked(enqueuePdfToWord).mockResolvedValue({ jobId: 'job-1' });
    vi.mocked(getPdfToWordJobStatus).mockResolvedValue({ status: 'completed' });
    vi.mocked(getPdfToWordResult).mockResolvedValue(docx);
    const user = userEvent.setup();
    render(<PdfToWordForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), pdf());
    await user.click(screen.getByRole('button', { name: 'Converter para Word' }));

    expect(await screen.findByText('Pronto! Documento do Word gerado.', {}, { timeout: 5000 })).toBeInTheDocument();
    expect(getPdfToWordJobStatus).toHaveBeenCalledWith('job-1');
    expect(getPdfToWordResult).toHaveBeenCalledWith('job-1');
    expect(screen.queryByText(/escaneado \(as páginas/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Baixar .docx' }));
    expect(downloadBlob).toHaveBeenCalledWith(docx, 'Relatório final.docx');
  });

  it('shows the OCR note when the PDF was scanned', async () => {
    vi.mocked(enqueuePdfToWord).mockResolvedValue({ jobId: 'job-2' });
    vi.mocked(getPdfToWordJobStatus).mockResolvedValue({ status: 'completed', note: OCR_NOTE });
    vi.mocked(getPdfToWordResult).mockResolvedValue(new Blob(['PK']));
    const user = userEvent.setup();
    render(<PdfToWordForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), pdf('digitalizado.pdf'));
    await user.click(screen.getByRole('button', { name: 'Converter para Word' }));

    expect(await screen.findByText(OCR_NOTE, {}, { timeout: 5000 })).toBeInTheDocument();
  });

  it('shows the server message when the job fails (e.g. password-protected)', async () => {
    vi.mocked(enqueuePdfToWord).mockResolvedValue({ jobId: 'job-3' });
    vi.mocked(getPdfToWordJobStatus).mockResolvedValue({ status: 'failed', message: 'O PDF está protegido por senha. Remova a senha e tente de novo.' });
    const user = userEvent.setup();
    render(<PdfToWordForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), pdf());
    await user.click(screen.getByRole('button', { name: 'Converter para Word' }));

    expect(await screen.findByRole('alert', {}, { timeout: 5000 })).toHaveTextContent('O PDF está protegido por senha.');
  });

  it('links to the public source code of the converter (AGPL)', () => {
    render(<PdfToWordForm />);
    expect(screen.getByRole('link', { name: 'Código-fonte do conversor' })).toHaveAttribute('href', 'https://github.com/LeonardoGranadier/mil1-pdf-para-word');
  });

  it('is bilingual', () => {
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <PdfToWordForm />
      </LanguageProvider>,
    );
    expect(screen.getByRole('button', { name: 'Convert to Word' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Converter source code' })).toBeInTheDocument();
  });
});

describe('docxNameFor', () => {
  it.each([
    ['Relatório final.pdf', 'Relatório final.docx'],
    ['CONTRATO.PDF', 'CONTRATO.docx'],
    ['sem-extensao', 'sem-extensao.docx'],
    ['.pdf', 'documento.docx'],
  ])('%j → %j', (input, expected) => {
    expect(docxNameFor(input)).toBe(expected);
  });
});
