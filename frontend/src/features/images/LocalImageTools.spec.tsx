import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { loadImageFile } from '../../utils/loadImageFile';
import { createSticker, StickerError } from '../../utils/stickerImage';
import { IdPhotoForm } from './IdPhotoForm';
import { RemoveMetadataForm } from './RemoveMetadataForm';
import { StickerForm } from './StickerForm';

vi.mock('../../utils/loadImageFile', () => ({ loadImageFile: vi.fn() }));
vi.mock('../../utils/stickerImage', async (original) => ({ ...(await original<object>()), createSticker: vi.fn() }));

// O jsdom não desenha de verdade: o recorte é conferido no navegador.
vi.mock('../../utils/idPhotoSheet', async (original) => ({ ...(await original<object>()), drawPhoto: vi.fn() }));

const file = (bytes: number[] = [1]) => new File([new Uint8Array(bytes)], 'foto.png', { type: 'image/png' });

describe('RemoveMetadataForm', () => {
  it('says when the photo was already clean', async () => {
    render(<RemoveMetadataForm />);
    await userEvent.upload(screen.getByLabelText('Foto'), file([0xff, 0xd8, 0xff, 0xd9]));
    expect(await screen.findByText(/já estava limpa/)).toBeInTheDocument();
    expect(screen.getByText('Localização (GPS): não encontrado')).toBeInTheDocument();
  });
  it('explains an unsupported file', async () => {
    render(<RemoveMetadataForm />);
    await userEvent.upload(screen.getByLabelText('Foto'), file());
    expect(await screen.findByRole('alert')).toHaveTextContent('HEIC');
  });
});

describe('StickerForm', () => {
  it('creates the sticker with the chosen framing', async () => {
    vi.mocked(createSticker).mockResolvedValue(new Blob([new Uint8Array(2048)], { type: 'image/webp' }));
    render(<StickerForm />);
    await userEvent.upload(screen.getByLabelText('Imagem'), file());
    await userEvent.selectOptions(screen.getByLabelText('Enquadramento'), 'cover');
    await userEvent.click(screen.getByRole('button', { name: 'Criar figurinha' }));
    expect(createSticker).toHaveBeenCalledWith(expect.any(File), 'cover');
    expect(await screen.findByText('512 × 512 · 2 KB')).toBeInTheDocument();
  });
  it('explains a browser without WebP', async () => {
    vi.mocked(createSticker).mockRejectedValue(new StickerError('unsupported'));
    render(<StickerForm />);
    await userEvent.upload(screen.getByLabelText('Imagem'), file());
    await userEvent.click(screen.getByRole('button', { name: 'Criar figurinha' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('não cria arquivos WebP');
  });
});

describe('IdPhotoForm', () => {
  it('shows the framing controls only after opening a photo', async () => {
    vi.mocked(loadImageFile).mockResolvedValue({ naturalWidth: 600, naturalHeight: 800, src: 'blob:x' } as HTMLImageElement);
    render(<IdPhotoForm />);
    expect(screen.queryByLabelText('Aproximar')).not.toBeInTheDocument();
    await userEvent.upload(screen.getByLabelText('Foto'), file());
    expect(await screen.findByLabelText('Aproximar')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Montar folha' })).toBeEnabled();
  });
});
