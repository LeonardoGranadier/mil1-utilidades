import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UuidGeneratorForm } from './UuidGeneratorForm';

const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe('UuidGeneratorForm', () => {
  it('generates 1 UUID by default', async () => {
    const user = userEvent.setup();
    render(<UuidGeneratorForm />);

    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    expect(textarea.value.split('\n')).toHaveLength(1);
    expect(textarea.value).toMatch(UUID_V4_RE);
  });

  it('generates the requested quantity of unique UUIDs', async () => {
    const user = userEvent.setup();
    render(<UuidGeneratorForm />);

    const quantityInput = screen.getByLabelText('Quantidade (1 a 100)');
    await user.clear(quantityInput);
    await user.type(quantityInput, '5');
    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    const lines = textarea.value.split('\n');
    expect(lines).toHaveLength(5);
    expect(new Set(lines).size).toBe(5);
  });

  it('clamps quantity to the 1-100 range on generate, even without leaving the field', async () => {
    const user = userEvent.setup();
    render(<UuidGeneratorForm />);

    const quantityInput = screen.getByLabelText('Quantidade (1 a 100)') as HTMLInputElement;
    await user.clear(quantityInput);
    await user.type(quantityInput, '500');
    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    expect(quantityInput).toHaveValue(100);
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    expect(textarea.value.split('\n')).toHaveLength(100);
  });

  it('clamps quantity to the 1-100 range on blur', async () => {
    const user = userEvent.setup();
    render(<UuidGeneratorForm />);

    const quantityInput = screen.getByLabelText('Quantidade (1 a 100)') as HTMLInputElement;
    await user.clear(quantityInput);
    await user.type(quantityInput, '500');
    await user.tab();

    expect(quantityInput).toHaveValue(100);
  });
});
