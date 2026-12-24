import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { openPdf, renderPdfPage, type PDFDocumentProxy } from '../../utils/renderPdfPage';
import { SignPdfForm } from './SignPdfForm';

// O pdf.js depende de Worker e canvas de verdade: conferido no navegador.
vi.mock('../../utils/renderPdfPage', () => ({ openPdf: vi.fn(), renderPdfPage: vi.fn() }));

const upload = () => userEvent.upload(screen.getByLabelText('PDF'), new File(['%PDF'], 'contrato.pdf', { type: 'application/pdf' }));

describe('SignPdfForm', () => {
  it('opens the PDF, lists its pages and waits for a signature', async () => {
    vi.mocked(openPdf).mockResolvedValue({ numPages: 3, loadingTask: { destroy: vi.fn() } } as unknown as PDFDocumentProxy);
    vi.mocked(renderPdfPage).mockImplementation(async () => document.createElement('canvas'));
    render(<SignPdfForm />);
    await upload();
    expect((await screen.findByLabelText('Página (de 3)')).querySelectorAll('option')).toHaveLength(3);
    await userEvent.selectOptions(screen.getByLabelText('Página (de 3)'), '2');
    expect(renderPdfPage).toHaveBeenLastCalledWith(expect.anything(), 2, expect.any(Number));
    expect(screen.getByRole('button', { name: 'Assinar e baixar' })).toBeDisabled();
  });

  it('points a protected PDF to the unlock tool', async () => {
    vi.mocked(openPdf).mockRejectedValue(Object.assign(new Error('senha'), { name: 'PasswordException' }));
    render(<SignPdfForm />);
    await upload();
    expect(await screen.findByRole('alert')).toHaveTextContent('Desbloquear PDF');
  });
});
