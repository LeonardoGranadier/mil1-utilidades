import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { convertAudio } from '../../services/audio';
import { ConvertAudioForm } from './ConvertAudioForm';

vi.mock('../../services/audio', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/audio')>();
  return { ...actual, convertAudio: vi.fn() };
});

const convertAudioMock = vi.mocked(convertAudio);

function fakeAudioFile(): File {
  return new File(['fake-wav-bytes'], 'audio.wav', { type: 'audio/wav' });
}

describe('ConvertAudioForm', () => {
  afterEach(() => {
    convertAudioMock.mockReset();
  });

  it('converts with the default "mp3" format and shows an audio player for the result', async () => {
    convertAudioMock.mockResolvedValue(new Blob(['fake-mp3'], { type: 'audio/mpeg' }));
    const user = userEvent.setup();
    render(<ConvertAudioForm />);

    expect(screen.getByLabelText('Formato de destino')).toHaveValue('mp3');

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByRole('button', { name: 'Baixar .mp3' })).toBeInTheDocument();
    expect(convertAudioMock).toHaveBeenCalledWith(expect.any(File), 'mp3');
  });

  it('submits the chosen format', async () => {
    convertAudioMock.mockResolvedValue(new Blob(['fake-ogg'], { type: 'audio/ogg' }));
    const user = userEvent.setup();
    render(<ConvertAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.selectOptions(screen.getByLabelText('Formato de destino'), 'ogg');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByRole('button', { name: 'Baixar .ogg' })).toBeInTheDocument();
    expect(convertAudioMock).toHaveBeenCalledWith(expect.any(File), 'ogg');
  });

  it('shows the backend error message on failure', async () => {
    convertAudioMock.mockRejectedValue(
      new Error('Não foi possível converter este áudio. Verifique se o arquivo não está corrompido.'),
    );
    const user = userEvent.setup();
    render(<ConvertAudioForm />);

    await user.upload(screen.getByLabelText('Arquivo de áudio'), fakeAudioFile());
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(
      await screen.findByText('Não foi possível converter este áudio. Verifique se o arquivo não está corrompido.'),
    ).toBeInTheDocument();
  });
});
