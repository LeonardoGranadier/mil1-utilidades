import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { pdfToImage } from '../../services/pdf';
import { PdfToImageForm } from './PdfToImageForm';

vi.mock('../../services/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/pdf')>();
  return { ...actual, pdfToImage: vi.fn() };
});

const pdfToImageMock = vi.mocked(pdfToImage);

function fakePdfFile(): File {
  return new File(['%PDF-1.4'], 'doc.pdf', { type: 'application/pdf' });
}

describe('PdfToImageForm', () => {
  afterEach(() => {
    pdfToImageMock.mockReset();
  });

  it('defaults to page 1 and renders the preview after converting', async () => {
    pdfToImageMock.mockResolvedValue(new Blob(['fake-png'], { type: 'image/png' }));
    const user = userEvent.setup();
    render(<PdfToImageForm />);

    expect(screen.getByLabelText('Número da página')).toHaveValue('1');

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByRole('img', { name: 'Página 1 convertida' })).toBeInTheDocument();
    expect(pdfToImageMock).toHaveBeenCalledWith(expect.any(File), '1');
  });

  it('shows the backend error message on failure', async () => {
    pdfToImageMock.mockRejectedValue(new Error('Página 10 não existe neste PDF (ele tem 2 páginas).'));
    const user = userEvent.setup();
    render(<PdfToImageForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    await user.clear(screen.getByLabelText('Número da página'));
    await user.type(screen.getByLabelText('Número da página'), '10');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText('Página 10 não existe neste PDF (ele tem 2 páginas).')).toBeInTheDocument();
  });
});
