import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ColorPaletteGeneratorForm } from './ColorPaletteGeneratorForm';

const HEX_RE = /^#[0-9a-f]{6}$/i;

describe('ColorPaletteGeneratorForm', () => {
  it('generates an analogous palette (5 colors) by default', async () => {
    const user = userEvent.setup();
    render(<ColorPaletteGeneratorForm />);

    await user.click(screen.getByRole('button', { name: 'Gerar paleta' }));

    const swatches = await screen.findAllByRole('button', { name: HEX_RE });
    expect(swatches).toHaveLength(5);
  });

  it('generates a complementary palette (2 colors) when switched', async () => {
    const user = userEvent.setup();
    render(<ColorPaletteGeneratorForm />);

    await user.selectOptions(screen.getByLabelText('Esquema'), 'complementary');
    await user.click(screen.getByRole('button', { name: 'Gerar paleta' }));

    const swatches = await screen.findAllByRole('button', { name: HEX_RE });
    expect(swatches).toHaveLength(2);
  });

  it('copies the color to the clipboard when a swatch is clicked', async () => {
    const user = userEvent.setup();
    // Depois de userEvent.setup(): ele define seu próprio navigator.clipboard
    // internamente, sobrescrevendo qualquer stub definido antes.
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<ColorPaletteGeneratorForm />);

    await user.click(screen.getByRole('button', { name: 'Gerar paleta' }));
    const [firstSwatch] = await screen.findAllByRole('button', { name: HEX_RE });
    await user.click(firstSwatch);

    expect(writeText).toHaveBeenCalled();
    expect(await screen.findByText('Copiado!')).toBeInTheDocument();
  });
});
