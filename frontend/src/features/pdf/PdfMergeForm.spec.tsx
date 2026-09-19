import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mergePdfs } from '../../services/pdf';
import { PdfMergeForm } from './PdfMergeForm';

vi.mock('../../services/pdf', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/pdf')>();
  return { ...actual, mergePdfs: vi.fn() };
});

const mergePdfsMock = vi.mocked(mergePdfs);

function fakePdfFile(name: string): File {
  return new File(['%PDF-1.4'], name, { type: 'application/pdf' });
}

describe('PdfMergeForm', () => {
  afterEach(() => {
    mergePdfsMock.mockReset();
  });

  it('requires at least 2 files before enabling the submit button', async () => {
    const user = userEvent.setup();
    render(<PdfMergeForm />);
    const button = screen.getByRole('button', { name: 'Juntar PDFs' });

    expect(button).toBeDisabled();

    await user.upload(screen.getByLabelText('Arquivos PDF (pelo menos 2)'), [fakePdfFile('a.pdf')]);
    expect(button).toBeDisabled();
    expect(screen.getByText('Selecione pelo menos 2 arquivos.')).toBeInTheDocument();
  });

  it('merges 2+ files and offers the result for download', async () => {
    mergePdfsMock.mockResolvedValue(new Blob(['%PDF-1.4'], { type: 'application/pdf' }));
    const user = userEvent.setup();
    render(<PdfMergeForm />);

    await user.upload(screen.getByLabelText('Arquivos PDF (pelo menos 2)'), [fakePdfFile('a.pdf'), fakePdfFile('b.pdf')]);
    await user.click(screen.getByRole('button', { name: 'Juntar PDFs' }));

    expect(await screen.findByRole('button', { name: 'Baixar PDF mesclado' })).toBeInTheDocument();
    expect(mergePdfsMock).toHaveBeenCalledTimes(1);
    expect(mergePdfsMock.mock.calls[0]![0]).toHaveLength(2);
  });

  it('shows the backend error message on failure', async () => {
    mergePdfsMock.mockRejectedValue(new Error('Não foi possível juntar os PDFs.'));
    const user = userEvent.setup();
    render(<PdfMergeForm />);

    await user.upload(screen.getByLabelText('Arquivos PDF (pelo menos 2)'), [fakePdfFile('a.pdf'), fakePdfFile('b.pdf')]);
    await user.click(screen.getByRole('button', { name: 'Juntar PDFs' }));

    expect(await screen.findByText('Não foi possível juntar os PDFs.')).toBeInTheDocument();
  });
});
