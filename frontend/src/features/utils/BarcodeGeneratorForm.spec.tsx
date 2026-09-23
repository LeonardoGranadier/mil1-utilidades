import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BarcodeGeneratorForm } from './BarcodeGeneratorForm';

describe('BarcodeGeneratorForm', () => {
  it('generates a real CODE128 barcode image and offers a download button', async () => {
    const user = userEvent.setup();
    render(<BarcodeGeneratorForm />);

    await user.type(screen.getByLabelText('Texto ou número'), 'PRODUTO-001');
    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    const img = await screen.findByRole('img');
    expect(img).toHaveAttribute('src', expect.stringMatching(/^data:image\/png;base64,/));
    expect(screen.getByRole('button', { name: 'Baixar PNG' })).toBeInTheDocument();
  });

  it('shows an error when the text is incompatible with the chosen format', async () => {
    const user = userEvent.setup();
    render(<BarcodeGeneratorForm />);

    await user.selectOptions(screen.getByLabelText('Formato do código de barras'), 'EAN-13 (13 dígitos)');
    await user.type(screen.getByLabelText('Texto ou número'), 'not-numeric');
    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    expect(
      await screen.findByText(
        'Não foi possível gerar um código EAN13 com esse texto — confira se o valor é compatível com o formato escolhido.',
      ),
    ).toBeInTheDocument();
  });
});
