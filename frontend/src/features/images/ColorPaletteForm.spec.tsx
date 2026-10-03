import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { extractColorPalette } from '../../utils/extractColorPalette';
import { LanguageProvider } from '../../context/LanguageProvider';
import { ColorPaletteForm } from './ColorPaletteForm';

vi.mock('../../utils/extractColorPalette', () => ({ extractColorPalette: vi.fn() }));

const extractColorPaletteMock = vi.mocked(extractColorPalette);

function fakeImageFile(): File {
  return new File(['fake-image-bytes'], 'foto.png', { type: 'image/png' });
}

describe('ColorPaletteForm', () => {
  afterEach(() => {
    extractColorPaletteMock.mockReset();
  });

  it('extracts and shows the color swatches', async () => {
    extractColorPaletteMock.mockResolvedValue([
      { hex: '#ff0000', percent: 60 },
      { hex: '#0000ff', percent: 40 },
    ]);
    const user = userEvent.setup();
    render(<ColorPaletteForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Extrair cores' }));

    expect(await screen.findByText('#ff0000 · 60%')).toBeInTheDocument();
    expect(screen.getByText('#0000ff · 40%')).toBeInTheDocument();
  });

  it('copies the hex code to the clipboard when a swatch is clicked', async () => {
    extractColorPaletteMock.mockResolvedValue([{ hex: '#ff0000', percent: 100 }]);
    const user = userEvent.setup();
    // Depois de userEvent.setup(): ele define seu próprio navigator.clipboard
    // internamente, sobrescrevendo qualquer stub definido antes.
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<ColorPaletteForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Extrair cores' }));
    await user.click(await screen.findByText('#ff0000 · 100%'));

    expect(writeText).toHaveBeenCalledWith('#ff0000');
    expect(await screen.findByText('Copiado! · 100%')).toBeInTheDocument();
  });

  it('shows an error message on failure', async () => {
    extractColorPaletteMock.mockRejectedValue(new Error('Não foi possível processar essa imagem.'));
    const user = userEvent.setup();
    render(<ColorPaletteForm />);

    await user.upload(screen.getByLabelText('Imagem'), fakeImageFile());
    await user.click(screen.getByRole('button', { name: 'Extrair cores' }));

    expect(await screen.findByText('Não foi possível processar essa imagem.')).toBeInTheDocument();
  });
});

describe('ColorPaletteForm in English', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows the form text in English when the language is EN', () => {
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <ColorPaletteForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Color palette' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Extract colors' })).toBeInTheDocument();
    expect(screen.getByText('Click a color to copy its hex code. Processed entirely in your browser.')).toBeInTheDocument();
    expect(screen.getByText('Choose a file')).toBeInTheDocument();
  });
});
