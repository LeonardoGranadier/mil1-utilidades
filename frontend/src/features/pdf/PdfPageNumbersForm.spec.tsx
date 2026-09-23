import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { addPdfPageNumbers } from '../../services/pdf';
import { PdfPageNumbersForm } from './PdfPageNumbersForm';

vi.mock('../../services/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/pdf')>();
  return { ...actual, addPdfPageNumbers: vi.fn() };
});

const addPdfPageNumbersMock = vi.mocked(addPdfPageNumbers);

function fakePdfFile(): File {
  return new File(['%PDF-1.4'], 'doc.pdf', { type: 'application/pdf' });
}

describe('PdfPageNumbersForm', () => {
  afterEach(() => {
    addPdfPageNumbersMock.mockReset();
  });

  it('requires a file before enabling submit', async () => {
    const user = userEvent.setup();
    render(<PdfPageNumbersForm />);
    const button = screen.getByRole('button', { name: 'Numerar páginas' });

    expect(button).toBeDisabled();
    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    expect(button).toBeEnabled();
  });

  it('submits the file, then offers the result for download', async () => {
    addPdfPageNumbersMock.mockResolvedValue(new Blob(['%PDF-1.4'], { type: 'application/pdf' }));
    const user = userEvent.setup();
    render(<PdfPageNumbersForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    await user.click(screen.getByRole('button', { name: 'Numerar páginas' }));

    expect(await screen.findByRole('button', { name: 'Baixar PDF' })).toBeInTheDocument();
    expect(addPdfPageNumbersMock).toHaveBeenCalledWith(expect.any(File));
  });

  it('shows the backend error message on failure', async () => {
    addPdfPageNumbersMock.mockRejectedValue(new Error('Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.'));
    const user = userEvent.setup();
    render(<PdfPageNumbersForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    await user.click(screen.getByRole('button', { name: 'Numerar páginas' }));

    expect(
      await screen.findByText('Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.'),
    ).toBeInTheDocument();
  });
});
