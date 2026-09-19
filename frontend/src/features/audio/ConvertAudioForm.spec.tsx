import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueAudioConvert, getAudioConvertJobStatus, getAudioConvertResult } from '../../services/audio';
import { ConvertAudioForm } from './ConvertAudioForm';

vi.mock('../../services/audio', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/audio')>();
  return { ...actual, enqueueAudioConvert: vi.fn(), getAudioConvertJobStatus: vi.fn(), getAudioConvertResult: vi.fn() };
});

const enqueueAudioConvertMock = vi.mocked(enqueueAudioConvert);
const getAudioConvertJobStatusMock = vi.mocked(getAudioConvertJobStatus);
const getAudioConvertResultMock = vi.mocked(getAudioConvertResult);

function fakeAudioFile(): File {
  return new File(['fake-wav-bytes'], 'audio.wav', { type: 'audio/wav' });
}

describe('ConvertAudioForm', () => {
  afterEach(() => {
    enqueueAudioConvertMock.mockReset();
    getAudioConvertJobStatusMock.mockReset();
    getAudioConvertResultMock.mockReset();
  });

  it('enqueues with the default "mp3" format, polls, and shows an audio player once the result is downloaded', async () => {
    enqueueAudioConvertMock.mockResolvedValue({ jobId: 'job-1' });
    getAudioConvertJobStatusMock.mockResolvedValue({ status: 'completed' });
    getAudioConvertResultMock.mockResolvedValue(new Blob(['fake-mp3'], { type: 'audio/mpeg' }));
    const user = userEvent.setup();
    render(<ConvertAudioForm />);

    expect(screen.getByLabelText('Formato de destino')).toHaveValue('mp3');

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByRole('button', { name: 'Baixar .mp3' })).toBeInTheDocument();
    expect(enqueueAudioConvertMock).toHaveBeenCalledWith(expect.any(File), 'mp3');
    expect(getAudioConvertJobStatusMock).toHaveBeenCalledWith('job-1');
    expect(getAudioConvertResultMock).toHaveBeenCalledWith('job-1');
  });

  it('submits the chosen format', async () => {
    enqueueAudioConvertMock.mockResolvedValue({ jobId: 'job-1' });
    getAudioConvertJobStatusMock.mockResolvedValue({ status: 'completed' });
    getAudioConvertResultMock.mockResolvedValue(new Blob(['fake-ogg'], { type: 'audio/ogg' }));
    const user = userEvent.setup();
    render(<ConvertAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.selectOptions(screen.getByLabelText('Formato de destino'), 'ogg');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByRole('button', { name: 'Baixar .ogg' })).toBeInTheDocument();
    expect(enqueueAudioConvertMock).toHaveBeenCalledWith(expect.any(File), 'ogg');
  });

  it('shows the backend error message if enqueueing fails', async () => {
    enqueueAudioConvertMock.mockRejectedValue(new Error('Arquivo não reconhecido como um áudio válido.'));
    const user = userEvent.setup();
    render(<ConvertAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText('Arquivo não reconhecido como um áudio válido.')).toBeInTheDocument();
    expect(getAudioConvertJobStatusMock).not.toHaveBeenCalled();
  });

  it('shows the backend error message when the job fails', async () => {
    enqueueAudioConvertMock.mockResolvedValue({ jobId: 'job-1' });
    getAudioConvertJobStatusMock.mockResolvedValue({
      status: 'failed',
      message: 'Não foi possível converter este áudio. Verifique se o arquivo não está corrompido.',
    });
    const user = userEvent.setup();
    render(<ConvertAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(
      await screen.findByText('Não foi possível converter este áudio. Verifique se o arquivo não está corrompido.'),
    ).toBeInTheDocument();
  });
});
