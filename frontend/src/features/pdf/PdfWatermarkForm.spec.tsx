import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { watermarkPdf } from '../../services/pdf';
import { PdfWatermarkForm } from './PdfWatermarkForm';

vi.mock('../../services/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/pdf')>();
  return { ...actual, watermarkPdf: vi.fn() };
});

const watermarkPdfMock = vi.mocked(watermarkPdf);

function fakePdfFile(): File {
  return new File(['%PDF-1.4'], 'doc.pdf', { type: 'application/pdf' });
}

describe('PdfWatermarkForm', () => {
  afterEach(() => {
    watermarkPdfMock.mockReset();
  });

  it('requires both a file and watermark text before enabling submit', async () => {
    const user = userEvent.setup();
    render(<PdfWatermarkForm />);
    const button = screen.getByRole('button', { name: "Adicionar marca d'água" });

    expect(button).toBeDisabled();
    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    expect(button).toBeDisabled();

    await user.type(screen.getByLabelText("Texto da marca d'água"), 'CONFIDENCIAL');
    expect(button).toBeEnabled();
  });

  it('submits the file and text, then offers the result for download', async () => {
    watermarkPdfMock.mockResolvedValue(new Blob(['%PDF-1.4'], { type: 'application/pdf' }));
    const user = userEvent.setup();
    render(<PdfWatermarkForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    await user.type(screen.getByLabelText("Texto da marca d'água"), 'CONFIDENCIAL');
    await user.click(screen.getByRole('button', { name: "Adicionar marca d'água" }));

    expect(await screen.findByRole('button', { name: 'Baixar PDF' })).toBeInTheDocument();
    expect(watermarkPdfMock).toHaveBeenCalledWith(expect.any(File), 'CONFIDENCIAL');
  });

  it('shows the backend error message on failure', async () => {
    watermarkPdfMock.mockRejectedValue(new Error('Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.'));
    const user = userEvent.setup();
    render(<PdfWatermarkForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    await user.type(screen.getByLabelText("Texto da marca d'água"), 'CONFIDENCIAL');
    await user.click(screen.getByRole('button', { name: "Adicionar marca d'água" }));

    expect(
      await screen.findByText('Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.'),
    ).toBeInTheDocument();
  });
});
