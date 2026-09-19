import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { splitPdf } from '../../services/pdf';
import { PdfSplitForm } from './PdfSplitForm';

vi.mock('../../services/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/pdf')>();
  return { ...actual, splitPdf: vi.fn() };
});

const splitPdfMock = vi.mocked(splitPdf);

function fakePdfFile(): File {
  return new File(['%PDF-1.4'], 'doc.pdf', { type: 'application/pdf' });
}

describe('PdfSplitForm', () => {
  afterEach(() => {
    splitPdfMock.mockReset();
  });

  it('requires both a file and a group selection before enabling submit', async () => {
    const user = userEvent.setup();
    render(<PdfSplitForm />);
    const button = screen.getByRole('button', { name: 'Separar PDF' });

    expect(button).toBeDisabled();
    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    expect(button).toBeDisabled();

    await user.type(screen.getByLabelText('Grupos de páginas'), '1-3;4-6;7');
    expect(button).toBeEnabled();
  });

  it('submits the file and the groups, then offers the .zip for download', async () => {
    splitPdfMock.mockResolvedValue(new Blob(['PK'], { type: 'application/zip' }));
    const user = userEvent.setup();
    render(<PdfSplitForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    await user.type(screen.getByLabelText('Grupos de páginas'), '1-3;4-6;7');
    await user.click(screen.getByRole('button', { name: 'Separar PDF' }));

    expect(await screen.findByRole('button', { name: 'Baixar .zip' })).toBeInTheDocument();
    expect(splitPdfMock).toHaveBeenCalledWith(expect.any(File), '1-3;4-6;7');
  });

  it('shows the backend error message on failure', async () => {
    splitPdfMock.mockRejectedValue(new Error('Grupo 2 ("99"): Página 99 não existe.'));
    const user = userEvent.setup();
    render(<PdfSplitForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    await user.type(screen.getByLabelText('Grupos de páginas'), '1;99');
    await user.click(screen.getByRole('button', { name: 'Separar PDF' }));

    expect(await screen.findByText('Grupo 2 ("99"): Página 99 não existe.')).toBeInTheDocument();
  });
});
