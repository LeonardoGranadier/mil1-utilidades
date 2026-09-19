import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { convertVideo } from '../../services/video';
import { ConvertVideoForm } from './ConvertVideoForm';

vi.mock('../../services/video', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/video')>();
  return { ...actual, convertVideo: vi.fn() };
});

const convertVideoMock = vi.mocked(convertVideo);

function fakeVideoFile(): File {
  return new File(['fake-mp4-bytes'], 'video.mp4', { type: 'video/mp4' });
}

describe('ConvertVideoForm', () => {
  afterEach(() => {
    convertVideoMock.mockReset();
  });

  it('converts with the default format/quality and shows a video player for the result', async () => {
    convertVideoMock.mockResolvedValue(new Blob(['fake-mp4'], { type: 'video/mp4' }));
    const user = userEvent.setup();
    render(<ConvertVideoForm />);

    expect(screen.getByLabelText('Formato de destino')).toHaveValue('mp4');
    expect(screen.getByLabelText('Qualidade')).toHaveValue('medium');

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByRole('button', { name: 'Baixar .mp4' })).toBeInTheDocument();
    expect(convertVideoMock).toHaveBeenCalledWith(expect.any(File), 'mp4', 'medium');
  });

  it('submits the chosen format and quality', async () => {
    convertVideoMock.mockResolvedValue(new Blob(['fake-webm'], { type: 'video/webm' }));
    const user = userEvent.setup();
    render(<ConvertVideoForm />);

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.selectOptions(screen.getByLabelText('Formato de destino'), 'webm');
    await user.selectOptions(screen.getByLabelText('Qualidade'), 'high');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByRole('button', { name: 'Baixar .webm' })).toBeInTheDocument();
    expect(convertVideoMock).toHaveBeenCalledWith(expect.any(File), 'webm', 'high');
  });

  it('shows the backend error message on failure', async () => {
    convertVideoMock.mockRejectedValue(new Error('Não foi possível converter este vídeo.'));
    const user = userEvent.setup();
    render(<ConvertVideoForm />);

    await user.upload(screen.getByLabelText('Arquivo de vídeo'), fakeVideoFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText('Não foi possível converter este vídeo.')).toBeInTheDocument();
  });
});
