import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueWordToPdf, getWordToPdfJobStatus, getWordToPdfResult } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import { pdfNameFor } from '../../utils/pdfNameFor';
import { WordToPdfForm } from './WordToPdfForm';

vi.mock('../../services/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/pdf')>();
  return { ...actual, enqueueWordToPdf: vi.fn(), getWordToPdfJobStatus: vi.fn(), getWordToPdfResult: vi.fn() };
});
vi.mock('../../utils/downloadBlob', () => ({ downloadBlob: vi.fn() }));

const docx = (name = 'Relatório final.docx') =>
  new File(['x'], name, { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });

describe('WordToPdfForm (ADR-085)', () => {
  afterEach(() => vi.clearAllMocks());

  it('uploads, waits for the job and downloads the PDF with the document name', async () => {
    const pdf = new Blob(['%PDF-'], { type: 'application/pdf' });
    vi.mocked(enqueueWordToPdf).mockResolvedValue({ jobId: 'job-1' });
    vi.mocked(getWordToPdfJobStatus).mockResolvedValue({ status: 'completed' });
    vi.mocked(getWordToPdfResult).mockResolvedValue(pdf);
    const user = userEvent.setup();
    render(<WordToPdfForm />);

    await user.upload(screen.getByLabelText('Documento do Word ou OpenDocument'), docx());
    await user.click(screen.getByRole('button', { name: 'Converter para PDF' }));

    expect(await screen.findByText('Pronto! PDF gerado.', {}, { timeout: 5000 })).toBeInTheDocument();
    expect(getWordToPdfResult).toHaveBeenCalledWith('job-1');
    await user.click(screen.getByRole('button', { name: 'Baixar PDF' }));
    expect(downloadBlob).toHaveBeenCalledWith(pdf, 'Relatório final.pdf');
  });

  it('shows the server message when the job fails (e.g. password-protected)', async () => {
    vi.mocked(enqueueWordToPdf).mockResolvedValue({ jobId: 'job-2' });
    vi.mocked(getWordToPdfJobStatus).mockResolvedValue({ status: 'failed', message: 'Não foi possível converter o documento. Se ele estiver protegido por senha, remova a senha no Word e tente de novo.' });
    const user = userEvent.setup();
    render(<WordToPdfForm />);

    await user.upload(screen.getByLabelText('Documento do Word ou OpenDocument'), docx());
    await user.click(screen.getByRole('button', { name: 'Converter para PDF' }));

    expect(await screen.findByRole('alert', {}, { timeout: 5000 })).toHaveTextContent(/protegido por senha/);
  });

  it('shows an upload rejection right away (e.g. a spreadsheet)', async () => {
    vi.mocked(enqueueWordToPdf).mockRejectedValue(new Error('Arquivo não reconhecido como documento do Word (.docx ou .doc) ou OpenDocument (.odt).'));
    const user = userEvent.setup();
    render(<WordToPdfForm />);

    await user.upload(screen.getByLabelText('Documento do Word ou OpenDocument'), docx('planilha.docx'));
    await user.click(screen.getByRole('button', { name: 'Converter para PDF' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/não reconhecido/);
    expect(getWordToPdfJobStatus).not.toHaveBeenCalled();
  });

  it('keeps the submit button disabled until a file is chosen', () => {
    render(<WordToPdfForm />);
    expect(screen.getByRole('button', { name: 'Converter para PDF' })).toBeDisabled();
  });
});

describe('pdfNameFor', () => {
  it.each([
    ['Relatório final.docx', 'Relatório final.pdf'],
    ['curriculo.DOC', 'curriculo.pdf'],
    ['ata.odt', 'ata.pdf'],
    ['sem-extensao', 'sem-extensao.pdf'],
    ['.docx', 'documento.pdf'],
  ])('%s → %s', (input, expected) => {
    expect(pdfNameFor(input)).toBe(expected);
  });
});
