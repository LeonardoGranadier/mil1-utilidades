import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { compressPdf } from '../../services/pdf';
import { PdfCompressForm } from './PdfCompressForm';

vi.mock('../../services/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/pdf')>();
  return { ...actual, compressPdf: vi.fn() };
});

const compressPdfMock = vi.mocked(compressPdf);

function fakePdfFile(sizeBytes: number): File {
  return new File([new Uint8Array(sizeBytes)], 'doc.pdf', { type: 'application/pdf' });
}

describe('PdfCompressForm', () => {
  afterEach(() => {
    compressPdfMock.mockReset();
  });

  it('compresses with the default "ebook" quality and shows the size reduction', async () => {
    compressPdfMock.mockResolvedValue(new Blob([new Uint8Array(500)], { type: 'application/pdf' }));
    const user = userEvent.setup();
    render(<PdfCompressForm />);

    expect(screen.getByLabelText('Qualidade da compressão')).toHaveValue('ebook');

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile(1000));
    await user.click(screen.getByRole('button', { name: 'Comprimir' }));

    expect(await screen.findByRole('button', { name: 'Baixar PDF comprimido' })).toBeInTheDocument();
    expect(screen.getByText(/50% menor/)).toBeInTheDocument();
    expect(compressPdfMock).toHaveBeenCalledWith(expect.any(File), 'ebook');
  });

  it('submits the chosen quality preset', async () => {
    compressPdfMock.mockResolvedValue(new Blob([new Uint8Array(100)], { type: 'application/pdf' }));
    const user = userEvent.setup();
    render(<PdfCompressForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile(1000));
    await user.selectOptions(screen.getByLabelText('Qualidade da compressão'), 'screen');
    await user.click(screen.getByRole('button', { name: 'Comprimir' }));

    expect(await screen.findByRole('button', { name: 'Baixar PDF comprimido' })).toBeInTheDocument();
    expect(compressPdfMock).toHaveBeenCalledWith(expect.any(File), 'screen');
  });

  it('shows the backend error message on failure', async () => {
    compressPdfMock.mockRejectedValue(new Error('Não foi possível comprimir o PDF.'));
    const user = userEvent.setup();
    render(<PdfCompressForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile(1000));
    await user.click(screen.getByRole('button', { name: 'Comprimir' }));

    expect(await screen.findByText('Não foi possível comprimir o PDF.')).toBeInTheDocument();
  });
});
