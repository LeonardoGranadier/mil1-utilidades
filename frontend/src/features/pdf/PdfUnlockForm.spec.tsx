import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { unlockPdf } from '../../services/pdf';
import { PdfUnlockForm } from './PdfUnlockForm';

vi.mock('../../services/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/pdf')>();
  return { ...actual, unlockPdf: vi.fn() };
});

const unlockPdfMock = vi.mocked(unlockPdf);

function fakePdfFile(): File {
  return new File(['%PDF-1.4'], 'doc.pdf', { type: 'application/pdf' });
}

describe('PdfUnlockForm', () => {
  afterEach(() => {
    unlockPdfMock.mockReset();
  });

  it('requires both a file and a password before enabling submit', async () => {
    const user = userEvent.setup();
    render(<PdfUnlockForm />);
    const button = screen.getByRole('button', { name: 'Desbloquear PDF' });

    expect(button).toBeDisabled();
    await user.upload(screen.getByLabelText('Arquivo PDF protegido'), fakePdfFile());
    expect(button).toBeDisabled();

    await user.type(screen.getByLabelText('Senha atual do PDF'), 'segredo123');
    expect(button).toBeEnabled();
  });

  it('submits the file and password, then offers the result for download', async () => {
    unlockPdfMock.mockResolvedValue(new Blob(['%PDF-1.4'], { type: 'application/pdf' }));
    const user = userEvent.setup();
    render(<PdfUnlockForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF protegido'), fakePdfFile());
    await user.type(screen.getByLabelText('Senha atual do PDF'), 'segredo123');
    await user.click(screen.getByRole('button', { name: 'Desbloquear PDF' }));

    expect(await screen.findByRole('button', { name: 'Baixar PDF sem senha' })).toBeInTheDocument();
    expect(unlockPdfMock).toHaveBeenCalledWith(expect.any(File), 'segredo123');
  });

  it('shows the backend error message (e.g. wrong password) on failure', async () => {
    unlockPdfMock.mockRejectedValue(new Error('Não foi possível abrir o PDF. Verifique se a senha está correta.'));
    const user = userEvent.setup();
    render(<PdfUnlockForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF protegido'), fakePdfFile());
    await user.type(screen.getByLabelText('Senha atual do PDF'), 'senha-errada');
    await user.click(screen.getByRole('button', { name: 'Desbloquear PDF' }));

    expect(await screen.findByText('Não foi possível abrir o PDF. Verifique se a senha está correta.')).toBeInTheDocument();
  });
});
