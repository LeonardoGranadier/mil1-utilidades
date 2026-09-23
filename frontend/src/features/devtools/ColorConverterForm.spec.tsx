import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ColorConverterForm } from './ColorConverterForm';

describe('ColorConverterForm', () => {
  it('converts a HEX color to RGB/HSL', async () => {
    const user = userEvent.setup();
    render(<ColorConverterForm />);

    await user.type(screen.getByLabelText('Cor (HEX, RGB ou HSL)'), '#ff0000');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText('#ff0000')).toBeInTheDocument();
    expect(screen.getByText('RGB: rgb(255, 0, 0)')).toBeInTheDocument();
    expect(screen.getByText('HSL: hsl(0, 100%, 50%)')).toBeInTheDocument();
  });

  it('converts an rgb(...) color', async () => {
    const user = userEvent.setup();
    render(<ColorConverterForm />);

    await user.type(screen.getByLabelText('Cor (HEX, RGB ou HSL)'), 'rgb(0, 0, 255)');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText('#0000ff')).toBeInTheDocument();
  });

  it('shows an error for an unrecognized format', async () => {
    const user = userEvent.setup();
    render(<ColorConverterForm />);

    await user.type(screen.getByLabelText('Cor (HEX, RGB ou HSL)'), 'not-a-color');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText(/./, { selector: '.error' })).toBeInTheDocument();
  });
});
