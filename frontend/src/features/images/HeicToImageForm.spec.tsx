import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueHeicToImage, getHeicToImageJobStatus, getHeicToImageResult } from '../../services/images';
import { LanguageProvider } from '../../context/LanguageProvider';
import { HeicToImageForm } from './HeicToImageForm';

vi.mock('../../services/images', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/images')>();
  return {
    ...actual,
    enqueueHeicToImage: vi.fn(),
    getHeicToImageJobStatus: vi.fn(),
    getHeicToImageResult: vi.fn(),
  };
});

const enqueueHeicToImageMock = vi.mocked(enqueueHeicToImage);
const getHeicToImageJobStatusMock = vi.mocked(getHeicToImageJobStatus);
const getHeicToImageResultMock = vi.mocked(getHeicToImageResult);

function fakeHeicFile(): File {
  return new File(['fake-heic-bytes'], 'foto.heic', { type: 'image/heic' });
}

describe('HeicToImageForm', () => {
  afterEach(() => {
    enqueueHeicToImageMock.mockReset();
    getHeicToImageJobStatusMock.mockReset();
    getHeicToImageResultMock.mockReset();
  });

  it('defaults to JPEG, polls, and renders the preview once the result is downloaded', async () => {
    enqueueHeicToImageMock.mockResolvedValue({ jobId: 'job-1' });
    getHeicToImageJobStatusMock.mockResolvedValue({ status: 'completed' });
    getHeicToImageResultMock.mockResolvedValue(new Blob(['fake-jpeg'], { type: 'image/jpeg' }));
    const user = userEvent.setup();
    render(<HeicToImageForm />);

    expect(screen.getByLabelText('Formato de saída')).toHaveValue('jpeg');

    await user.upload(screen.getByLabelText('Imagem HEIC'), fakeHeicFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByRole('img', { name: 'Imagem convertida' })).toBeInTheDocument();
    expect(enqueueHeicToImageMock).toHaveBeenCalledWith(expect.any(File), 'jpeg');
    expect(getHeicToImageJobStatusMock).toHaveBeenCalledWith('job-1');
    expect(getHeicToImageResultMock).toHaveBeenCalledWith('job-1');
    expect(screen.getByRole('button', { name: 'Baixar JPEG' })).toBeInTheDocument();
  });

  it('enqueues with png when that format is selected', async () => {
    enqueueHeicToImageMock.mockResolvedValue({ jobId: 'job-2' });
    getHeicToImageJobStatusMock.mockResolvedValue({ status: 'completed' });
    getHeicToImageResultMock.mockResolvedValue(new Blob(['fake-png'], { type: 'image/png' }));
    const user = userEvent.setup();
    render(<HeicToImageForm />);

    await user.upload(screen.getByLabelText('Imagem HEIC'), fakeHeicFile());
    await user.selectOptions(screen.getByLabelText('Formato de saída'), 'png');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    await screen.findByRole('img', { name: 'Imagem convertida' });
    expect(enqueueHeicToImageMock).toHaveBeenCalledWith(expect.any(File), 'png');
  });

  it('shows the backend error message if enqueueing fails', async () => {
    enqueueHeicToImageMock.mockRejectedValue(
      new Error('Não foi possível abrir o arquivo. Verifique se é mesmo uma imagem HEIC.'),
    );
    const user = userEvent.setup();
    render(<HeicToImageForm />);

    await user.upload(screen.getByLabelText('Imagem HEIC'), fakeHeicFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(
      await screen.findByText('Não foi possível abrir o arquivo. Verifique se é mesmo uma imagem HEIC.'),
    ).toBeInTheDocument();
  });
});

describe('HeicToImageForm in English', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows the form text in English when the language is EN', () => {
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <HeicToImageForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'HEIC to JPEG/PNG' })).toBeInTheDocument();
    expect(screen.getByLabelText('HEIC image')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Convert to PNG' })).toBeInTheDocument();
    expect(screen.getByText('Photos taken on iPhones usually come in HEIC format.')).toBeInTheDocument();
    expect(screen.getByText('Choose a file')).toBeInTheDocument();
  });
});
