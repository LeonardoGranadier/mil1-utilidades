import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { selectPdfPages } from '../../services/pdf';
import { PdfSelectPagesForm } from './PdfSelectPagesForm';

vi.mock('../../services/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/pdf')>();
  return { ...actual, selectPdfPages: vi.fn() };
});

const selectPdfPagesMock = vi.mocked(selectPdfPages);

function fakePdfFile(): File {
  return new File(['%PDF-1.4'], 'doc.pdf', { type: 'application/pdf' });
}

describe('PdfSelectPagesForm', () => {
  afterEach(() => {
    selectPdfPagesMock.mockReset();
  });

  it('requires both a file and a page selection before enabling submit', async () => {
    const user = userEvent.setup();
    render(<PdfSelectPagesForm />);
    const button = screen.getByRole('button', { name: 'Gerar PDF' });

    expect(button).toBeDisabled();
    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    expect(button).toBeDisabled();

    await user.type(screen.getByLabelText('Páginas a selecionar'), '1,3,5-7');
    expect(button).toBeEnabled();
  });

  it('submits the file and the page selection, then offers the result for download', async () => {
    selectPdfPagesMock.mockResolvedValue(new Blob(['%PDF-1.4'], { type: 'application/pdf' }));
    const user = userEvent.setup();
    render(<PdfSelectPagesForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    await user.type(screen.getByLabelText('Páginas a selecionar'), '1,3,5-7');
    await user.click(screen.getByRole('button', { name: 'Gerar PDF' }));

    expect(await screen.findByRole('button', { name: 'Baixar PDF' })).toBeInTheDocument();
    expect(selectPdfPagesMock).toHaveBeenCalledWith(expect.any(File), '1,3,5-7');
  });

  it('shows the backend error message on failure', async () => {
    selectPdfPagesMock.mockRejectedValue(new Error('Página 99 não existe neste PDF (ele tem 3 páginas).'));
    const user = userEvent.setup();
    render(<PdfSelectPagesForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    await user.type(screen.getByLabelText('Páginas a selecionar'), '99');
    await user.click(screen.getByRole('button', { name: 'Gerar PDF' }));

    expect(await screen.findByText('Página 99 não existe neste PDF (ele tem 3 páginas).')).toBeInTheDocument();
  });
});
