import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { rotatePdf } from '../../services/pdf';
import { PdfRotateForm } from './PdfRotateForm';

vi.mock('../../services/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/pdf')>();
  return { ...actual, rotatePdf: vi.fn() };
});

const rotatePdfMock = vi.mocked(rotatePdf);

function fakePdfFile(): File {
  return new File(['%PDF-1.4'], 'doc.pdf', { type: 'application/pdf' });
}

describe('PdfRotateForm', () => {
  afterEach(() => {
    rotatePdfMock.mockReset();
  });

  it('requires a file before enabling submit (angle already has a default)', async () => {
    const user = userEvent.setup();
    render(<PdfRotateForm />);
    const button = screen.getByRole('button', { name: 'Girar PDF' });

    expect(button).toBeDisabled();
    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    expect(button).toBeEnabled();
  });

  it('submits the file with the default angle (90°), then offers the result for download', async () => {
    rotatePdfMock.mockResolvedValue(new Blob(['%PDF-1.4'], { type: 'application/pdf' }));
    const user = userEvent.setup();
    render(<PdfRotateForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    await user.click(screen.getByRole('button', { name: 'Girar PDF' }));

    expect(await screen.findByRole('button', { name: 'Baixar PDF' })).toBeInTheDocument();
    expect(rotatePdfMock).toHaveBeenCalledWith(expect.any(File), '90');
  });

  it('submits the chosen angle when changed', async () => {
    rotatePdfMock.mockResolvedValue(new Blob(['%PDF-1.4'], { type: 'application/pdf' }));
    const user = userEvent.setup();
    render(<PdfRotateForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    await user.selectOptions(screen.getByLabelText('Ângulo de rotação'), '180');
    await user.click(screen.getByRole('button', { name: 'Girar PDF' }));

    expect(rotatePdfMock).toHaveBeenCalledWith(expect.any(File), '180');
  });

  it('shows the backend error message on failure', async () => {
    rotatePdfMock.mockRejectedValue(new Error('Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.'));
    const user = userEvent.setup();
    render(<PdfRotateForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    await user.click(screen.getByRole('button', { name: 'Girar PDF' }));

    expect(
      await screen.findByText('Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.'),
    ).toBeInTheDocument();
  });
});
