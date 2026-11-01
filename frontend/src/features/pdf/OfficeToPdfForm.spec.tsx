import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueOfficeToPdf, getOfficeToPdfJobStatus, getOfficeToPdfResult } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import { pdfNameFor } from '../../utils/pdfNameFor';
import { PresentationToPdfForm, SpreadsheetToPdfForm, WordToPdfForm } from './OfficeToPdfForm';

vi.mock('../../services/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/pdf')>();
  return { ...actual, enqueueOfficeToPdf: vi.fn(), getOfficeToPdfJobStatus: vi.fn(), getOfficeToPdfResult: vi.fn() };
});
vi.mock('../../utils/downloadBlob', () => ({ downloadBlob: vi.fn() }));

const docx = (name = 'Relatório final.docx') =>
  new File(['x'], name, { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });

describe('WordToPdfForm (ADR-085)', () => {
  afterEach(() => vi.clearAllMocks());

  it('uploads, waits for the job and downloads the PDF with the document name', async () => {
    const pdf = new Blob(['%PDF-'], { type: 'application/pdf' });
    vi.mocked(enqueueOfficeToPdf).mockResolvedValue({ jobId: 'job-1' });
    vi.mocked(getOfficeToPdfJobStatus).mockResolvedValue({ status: 'completed' });
    vi.mocked(getOfficeToPdfResult).mockResolvedValue(pdf);
    const user = userEvent.setup();
    render(<WordToPdfForm />);

    await user.upload(screen.getByLabelText('Documento do Word ou OpenDocument'), docx());
    await user.click(screen.getByRole('button', { name: 'Converter para PDF' }));

    expect(await screen.findByText('Pronto! PDF gerado.', {}, { timeout: 5000 })).toBeInTheDocument();
    expect(getOfficeToPdfJobStatus).toHaveBeenCalledWith('word', 'job-1');
    expect(getOfficeToPdfResult).toHaveBeenCalledWith('word', 'job-1');
    expect(enqueueOfficeToPdf).toHaveBeenCalledWith('word', expect.any(File), {});
    await user.click(screen.getByRole('button', { name: 'Baixar PDF' }));
    expect(downloadBlob).toHaveBeenCalledWith(pdf, 'Relatório final.pdf');
  });

  it('shows the server message when the job fails (e.g. password-protected)', async () => {
    vi.mocked(enqueueOfficeToPdf).mockResolvedValue({ jobId: 'job-2' });
    vi.mocked(getOfficeToPdfJobStatus).mockResolvedValue({ status: 'failed', message: 'Não foi possível converter o documento. Se ele estiver protegido por senha, remova a senha no Word e tente de novo.' });
    const user = userEvent.setup();
    render(<WordToPdfForm />);

    await user.upload(screen.getByLabelText('Documento do Word ou OpenDocument'), docx());
    await user.click(screen.getByRole('button', { name: 'Converter para PDF' }));

    expect(await screen.findByRole('alert', {}, { timeout: 5000 })).toHaveTextContent(/protegido por senha/);
  });

  it('shows an upload rejection right away (e.g. a spreadsheet)', async () => {
    vi.mocked(enqueueOfficeToPdf).mockRejectedValue(new Error('Arquivo não reconhecido como documento do Word (.docx ou .doc) ou OpenDocument (.odt).'));
    const user = userEvent.setup();
    render(<WordToPdfForm />);

    await user.upload(screen.getByLabelText('Documento do Word ou OpenDocument'), docx('planilha.docx'));
    await user.click(screen.getByRole('button', { name: 'Converter para PDF' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/não reconhecido/);
    expect(getOfficeToPdfJobStatus).not.toHaveBeenCalled();
  });

  it('keeps the submit button disabled until a file is chosen', () => {
    render(<WordToPdfForm />);
    expect(screen.getByRole('button', { name: 'Converter para PDF' })).toBeDisabled();
  });
});

describe('SpreadsheetToPdfForm and PresentationToPdfForm (ADR-086)', () => {
  afterEach(() => vi.clearAllMocks());

  const pdf = new Blob(['%PDF-'], { type: 'application/pdf' });

  it('sends the landscape option for a spreadsheet only when checked, and names the PDF after the file', async () => {
    vi.mocked(enqueueOfficeToPdf).mockResolvedValue({ jobId: 'job-s' });
    vi.mocked(getOfficeToPdfJobStatus).mockResolvedValue({ status: 'completed' });
    vi.mocked(getOfficeToPdfResult).mockResolvedValue(pdf);
    const user = userEvent.setup();
    render(<SpreadsheetToPdfForm />);

    const input = screen.getByLabelText('Planilha do Excel ou OpenDocument');
    expect(input).toHaveAttribute('accept', expect.stringContaining('.xlsx'));
    await user.upload(input, new File(['x'], 'Contas 2026.xlsx'));
    await user.click(screen.getByRole('checkbox', { name: /Página deitada/ }));
    await user.click(screen.getByRole('button', { name: 'Converter para PDF' }));

    expect(await screen.findByText('Pronto! PDF gerado.', {}, { timeout: 5000 })).toBeInTheDocument();
    expect(enqueueOfficeToPdf).toHaveBeenCalledWith('spreadsheet', expect.any(File), { landscape: true });
    expect(getOfficeToPdfResult).toHaveBeenCalledWith('spreadsheet', 'job-s');
    await user.click(screen.getByRole('button', { name: 'Baixar PDF' }));
    expect(downloadBlob).toHaveBeenCalledWith(pdf, 'Contas 2026.pdf');
  });

  it('says hidden sheets are left out', () => {
    render(<SpreadsheetToPdfForm />);
    expect(screen.getByText(/Abas ocultas ficam de fora/)).toBeInTheDocument();
  });

  it('converts a presentation without the landscape option', async () => {
    vi.mocked(enqueueOfficeToPdf).mockResolvedValue({ jobId: 'job-p' });
    vi.mocked(getOfficeToPdfJobStatus).mockResolvedValue({ status: 'completed' });
    vi.mocked(getOfficeToPdfResult).mockResolvedValue(pdf);
    const user = userEvent.setup();
    render(<PresentationToPdfForm />);

    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    await user.upload(screen.getByLabelText('Apresentação do PowerPoint ou OpenDocument'), new File(['x'], 'Aula.pptx'));
    await user.click(screen.getByRole('button', { name: 'Converter para PDF' }));

    expect(await screen.findByText('Pronto! PDF gerado.', {}, { timeout: 5000 })).toBeInTheDocument();
    expect(enqueueOfficeToPdf).toHaveBeenCalledWith('presentation', expect.any(File), {});
    await user.click(screen.getByRole('button', { name: 'Baixar PDF' }));
    expect(downloadBlob).toHaveBeenCalledWith(pdf, 'Aula.pdf');
  });

  it('polls only once per job (stable status fetcher)', async () => {
    vi.mocked(enqueueOfficeToPdf).mockResolvedValue({ jobId: 'job-once' });
    vi.mocked(getOfficeToPdfJobStatus).mockResolvedValue({ status: 'completed' });
    vi.mocked(getOfficeToPdfResult).mockResolvedValue(pdf);
    const user = userEvent.setup();
    render(<PresentationToPdfForm />);
    await user.upload(screen.getByLabelText('Apresentação do PowerPoint ou OpenDocument'), new File(['x'], 'a.pptx'));
    await user.click(screen.getByRole('button', { name: 'Converter para PDF' }));
    await screen.findByText('Pronto! PDF gerado.', {}, { timeout: 5000 });
    expect(getOfficeToPdfJobStatus).toHaveBeenCalledTimes(1);
  });
});

describe('pdfNameFor', () => {
  it.each([
    ['Relatório final.docx', 'Relatório final.pdf'],
    ['curriculo.DOC', 'curriculo.pdf'],
    ['ata.odt', 'ata.pdf'],
    ['sem-extensao', 'sem-extensao.pdf'],
    ['.docx', 'documento.pdf'],
    ['Contas 2026.XLSX', 'Contas 2026.pdf'],
    ['orcamento.ods', 'orcamento.pdf'],
    ['Aula 3.pptx', 'Aula 3.pdf'],
    ['slides.ppt', 'slides.pdf'],
    ['tabela.csv', 'tabela.csv.pdf'],
  ])('%s → %s', (input, expected) => {
    expect(pdfNameFor(input)).toBe(expected);
  });
});
