import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueConvertVideo, getConvertVideoJobStatus, getConvertVideoResult } from '../../services/video';
import { ConvertVideoForm } from './ConvertVideoForm';

vi.mock('../../services/video', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/video')>();
  return { ...actual, enqueueConvertVideo: vi.fn(), getConvertVideoJobStatus: vi.fn(), getConvertVideoResult: vi.fn() };
});

const enqueueConvertVideoMock = vi.mocked(enqueueConvertVideo);
const getConvertVideoJobStatusMock = vi.mocked(getConvertVideoJobStatus);
const getConvertVideoResultMock = vi.mocked(getConvertVideoResult);

function fakeVideoFile(): File {
  return new File(['fake-mp4-bytes'], 'video.mp4', { type: 'video/mp4' });
}

describe('ConvertVideoForm', () => {
  afterEach(() => {
    enqueueConvertVideoMock.mockReset();
    getConvertVideoJobStatusMock.mockReset();
    getConvertVideoResultMock.mockReset();
  });

  it('enqueues with the default format/quality, polls, and shows a video player once the result is downloaded', async () => {
    enqueueConvertVideoMock.mockResolvedValue({ jobId: 'job-1' });
    getConvertVideoJobStatusMock.mockResolvedValue({ status: 'completed' });
    getConvertVideoResultMock.mockResolvedValue(new Blob(['fake-mp4'], { type: 'video/mp4' }));
    const user = userEvent.setup();
    render(<ConvertVideoForm />);

    expect(screen.getByLabelText('Formato de destino')).toHaveValue('mp4');
    expect(screen.getByLabelText('Qualidade')).toHaveValue('medium');

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByRole('button', { name: 'Baixar .mp4' })).toBeInTheDocument();
    expect(enqueueConvertVideoMock).toHaveBeenCalledWith(expect.any(File), 'mp4', 'medium');
    expect(getConvertVideoJobStatusMock).toHaveBeenCalledWith('job-1');
    expect(getConvertVideoResultMock).toHaveBeenCalledWith('job-1');
  });

  it('submits the chosen format and quality', async () => {
    enqueueConvertVideoMock.mockResolvedValue({ jobId: 'job-1' });
    getConvertVideoJobStatusMock.mockResolvedValue({ status: 'completed' });
    getConvertVideoResultMock.mockResolvedValue(new Blob(['fake-webm'], { type: 'video/webm' }));
    const user = userEvent.setup();
    render(<ConvertVideoForm />);

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.selectOptions(screen.getByLabelText('Formato de destino'), 'webm');
    await user.selectOptions(screen.getByLabelText('Qualidade'), 'high');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByRole('button', { name: 'Baixar .webm' })).toBeInTheDocument();
    expect(enqueueConvertVideoMock).toHaveBeenCalledWith(expect.any(File), 'webm', 'high');
  });

  it('shows the backend error message if enqueueing fails', async () => {
    enqueueConvertVideoMock.mockRejectedValue(new Error('Não foi possível converter este vídeo.'));
    const user = userEvent.setup();
    render(<ConvertVideoForm />);

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText('Não foi possível converter este vídeo.')).toBeInTheDocument();
  });

  it('shows the backend error message when the job fails', async () => {
    enqueueConvertVideoMock.mockResolvedValue({ jobId: 'job-1' });
    getConvertVideoJobStatusMock.mockResolvedValue({ status: 'failed', message: 'Não foi possível converter este vídeo.' });
    const user = userEvent.setup();
    render(<ConvertVideoForm />);

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText('Não foi possível converter este vídeo.')).toBeInTheDocument();
  });
});
