import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { enqueueSoundSticker, getSoundStickerJobStatus, getSoundStickerResult } from '../../services/video';
import { createSquareImage } from '../../utils/squareImage';
import { SoundStickerForm } from './SoundStickerForm';

vi.mock('../../services/video', () => ({ enqueueSoundSticker: vi.fn(), getSoundStickerJobStatus: vi.fn(), getSoundStickerResult: vi.fn() }));
vi.mock('../../utils/squareImage', () => ({ createSquareImage: vi.fn() }));

const square = new File(['q'], 'imagem.jpg', { type: 'image/jpeg' });
const audio = new File(['a'], 'som.mp3', { type: 'audio/mpeg' });

async function submit(start = '1,5') {
  const user = userEvent.setup();
  render(<SoundStickerForm />);
  expect(screen.getByRole('button', { name: 'Criar vídeo da figurinha' })).toBeDisabled();
  await user.upload(screen.getByLabelText('Imagem'), new File(['i'], 'foto.png', { type: 'image/png' }));
  await user.upload(screen.getByLabelText(/^Áudio/), audio);
  await user.clear(screen.getByLabelText('Começar em (segundos)'));
  await user.type(screen.getByLabelText('Começar em (segundos)'), start);
  await user.selectOptions(screen.getByLabelText('Duração'), '3');
  await user.click(screen.getByRole('button', { name: 'Criar vídeo da figurinha' }));
}

describe('SoundStickerForm', () => {
  beforeEach(() => vi.mocked(createSquareImage).mockResolvedValue(square));
  afterEach(() => vi.resetAllMocks());

  it('sends the square image and the chosen part, then shows the video', async () => {
    vi.mocked(enqueueSoundSticker).mockResolvedValue({ jobId: 'j1' });
    vi.mocked(getSoundStickerJobStatus).mockResolvedValue({ status: 'completed' });
    vi.mocked(getSoundStickerResult).mockResolvedValue(new Blob(['v'], { type: 'video/mp4' }));
    await submit();
    expect(enqueueSoundSticker).toHaveBeenCalledWith(square, audio, 1.5, 3);
    expect(await screen.findByRole('button', { name: 'Baixar vídeo' })).toBeInTheDocument();
  });

  it('shows the server message when the job fails', async () => {
    vi.mocked(enqueueSoundSticker).mockResolvedValue({ jobId: 'j1' });
    vi.mocked(getSoundStickerJobStatus).mockResolvedValue({ status: 'failed', message: 'O início escolhido passa do fim do áudio.' });
    await submit();
    expect(await screen.findByRole('alert')).toHaveTextContent('passa do fim');
    expect(screen.getByRole('button', { name: 'Criar vídeo da figurinha' })).toBeEnabled();
  });

  it('refuses an invalid start without sending anything', async () => {
    await submit('abc');
    expect(await screen.findByRole('alert')).toHaveTextContent('a partir de 0');
    expect(enqueueSoundSticker).not.toHaveBeenCalled();
  });
});
