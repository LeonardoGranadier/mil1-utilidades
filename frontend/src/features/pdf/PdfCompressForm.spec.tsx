import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueuePdfCompress, getPdfCompressJobStatus, getPdfCompressResult } from '../../services/pdf';
import { PdfCompressForm } from './PdfCompressForm';

vi.mock('../../services/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/pdf')>();
  return { ...actual, enqueuePdfCompress: vi.fn(), getPdfCompressJobStatus: vi.fn(), getPdfCompressResult: vi.fn() };
});

const enqueuePdfCompressMock = vi.mocked(enqueuePdfCompress);
const getPdfCompressJobStatusMock = vi.mocked(getPdfCompressJobStatus);
const getPdfCompressResultMock = vi.mocked(getPdfCompressResult);

function fakePdfFile(sizeBytes: number): File {
  return new File([new Uint8Array(sizeBytes)], 'doc.pdf', { type: 'application/pdf' });
}

describe('PdfCompressForm', () => {
  afterEach(() => {
    enqueuePdfCompressMock.mockReset();
    getPdfCompressJobStatusMock.mockReset();
    getPdfCompressResultMock.mockReset();
  });

  it('enqueues with the default "ebook" quality, polls, and shows the size reduction once downloaded', async () => {
    enqueuePdfCompressMock.mockResolvedValue({ jobId: 'job-1' });
    getPdfCompressJobStatusMock.mockResolvedValue({ status: 'completed' });
    getPdfCompressResultMock.mockResolvedValue(new Blob([new Uint8Array(500)], { type: 'application/pdf' }));
    const user = userEvent.setup();
    render(<PdfCompressForm />);

    expect(screen.getByLabelText('Qualidade da compressão')).toHaveValue('ebook');

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile(1000));
    await user.click(screen.getByRole('button', { name: 'Comprimir' }));

    expect(await screen.findByRole('button', { name: 'Baixar PDF comprimido' })).toBeInTheDocument();
    expect(screen.getByText(/50% menor/)).toBeInTheDocument();
    expect(enqueuePdfCompressMock).toHaveBeenCalledWith(expect.any(File), 'ebook');
    expect(getPdfCompressJobStatusMock).toHaveBeenCalledWith('job-1');
    expect(getPdfCompressResultMock).toHaveBeenCalledWith('job-1');
  });

  it('submits the chosen quality preset', async () => {
    enqueuePdfCompressMock.mockResolvedValue({ jobId: 'job-1' });
    getPdfCompressJobStatusMock.mockResolvedValue({ status: 'completed' });
    getPdfCompressResultMock.mockResolvedValue(new Blob([new Uint8Array(100)], { type: 'application/pdf' }));
    const user = userEvent.setup();
    render(<PdfCompressForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile(1000));
    await user.selectOptions(screen.getByLabelText('Qualidade da compressão'), 'screen');
    await user.click(screen.getByRole('button', { name: 'Comprimir' }));

    expect(await screen.findByRole('button', { name: 'Baixar PDF comprimido' })).toBeInTheDocument();
    expect(enqueuePdfCompressMock).toHaveBeenCalledWith(expect.any(File), 'screen');
  });

  it('shows the backend error message if enqueueing fails', async () => {
    enqueuePdfCompressMock.mockRejectedValue(new Error('Não foi possível comprimir o PDF.'));
    const user = userEvent.setup();
    render(<PdfCompressForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile(1000));
    await user.click(screen.getByRole('button', { name: 'Comprimir' }));

    expect(await screen.findByText('Não foi possível comprimir o PDF.')).toBeInTheDocument();
  });

  it('shows the backend error message when the job fails', async () => {
    enqueuePdfCompressMock.mockResolvedValue({ jobId: 'job-1' });
    getPdfCompressJobStatusMock.mockResolvedValue({ status: 'failed', message: 'Não foi possível comprimir o PDF.' });
    const user = userEvent.setup();
    render(<PdfCompressForm />);

    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile(1000));
    await user.click(screen.getByRole('button', { name: 'Comprimir' }));

    expect(await screen.findByText('Não foi possível comprimir o PDF.')).toBeInTheDocument();
  });

  it('does not offer a file that is not smaller than the original', async () => {
    enqueuePdfCompressMock.mockResolvedValue({ jobId: 'job-3' });
    getPdfCompressJobStatusMock.mockResolvedValue({ status: 'completed' });
    getPdfCompressResultMock.mockResolvedValue(new Blob([new Uint8Array(1200)], { type: 'application/pdf' }));
    const user = userEvent.setup();
    render(<PdfCompressForm />);
    await user.upload(screen.getByLabelText('Arquivo PDF'), fakePdfFile(1000));
    await user.click(screen.getByRole('button', { name: 'Comprimir' }));

    expect(await screen.findByText(/já está bem compactado/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Baixar PDF comprimido' })).not.toBeInTheDocument();
  });
});
