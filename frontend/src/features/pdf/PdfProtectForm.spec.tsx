import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { protectPdf } from '../../services/pdf';
import { PdfProtectForm } from './PdfProtectForm';

vi.mock('../../services/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/pdf')>();
  return { ...actual, protectPdf: vi.fn() };
});

const protectPdfMock = vi.mocked(protectPdf);

function fakePdfFile(): File {
  return new File(['%PDF-1.4'], 'doc.pdf', { type: 'application/pdf' });
}

describe('PdfProtectForm', () => {
  afterEach(() => {
    protectPdfMock.mockReset();
  });

  it('requires a file and a password with at least 4 characters before enabling submit', async () => {
    const user = userEvent.setup();
    render(<PdfProtectForm />);
    const button = screen.getByRole('button', { name: 'Proteger PDF' });
    const passwordField = screen.getByLabelText('Senha (mínimo 4 caracteres)');

    expect(button).toBeDisabled();
    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    expect(button).toBeDisabled();

    await user.type(passwordField, '123');
    expect(button).toBeDisabled();

    await user.type(passwordField, '4');
    expect(button).toBeEnabled();
  });

  it('submits the file and password, then offers the result for download', async () => {
    protectPdfMock.mockResolvedValue(new Blob(['%PDF-1.4'], { type: 'application/pdf' }));
    const user = userEvent.setup();
    render(<PdfProtectForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    await user.type(screen.getByLabelText('Senha (mínimo 4 caracteres)'), 'segredo123');
    await user.click(screen.getByRole('button', { name: 'Proteger PDF' }));

    expect(await screen.findByRole('button', { name: 'Baixar PDF protegido' })).toBeInTheDocument();
    expect(protectPdfMock).toHaveBeenCalledWith(expect.any(File), 'segredo123');
  });

  it('shows the backend error message on failure', async () => {
    protectPdfMock.mockRejectedValue(
      new Error('Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou já está protegido por senha.'),
    );
    const user = userEvent.setup();
    render(<PdfProtectForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile());
    await user.type(screen.getByLabelText('Senha (mínimo 4 caracteres)'), 'segredo123');
    await user.click(screen.getByRole('button', { name: 'Proteger PDF' }));

    expect(
      await screen.findByText('Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou já está protegido por senha.'),
    ).toBeInTheDocument();
  });
});
