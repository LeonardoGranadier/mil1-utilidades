import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { JsonFormatterForm } from './JsonFormatterForm';

// `fireEvent.change` (não `userEvent.type`) para o conteúdo JSON: chaves
// `{}` e colchetes `[]` têm significado especial na sintaxe do
// `userEvent.type` (ex.: interpretados como teclas), então digitar JSON de
// verdade caractere a caractere quebraria — `fireEvent.change` seta o
// value direto, sem interpretar nada.
describe('JsonFormatterForm', () => {
  it('formats valid JSON with indentation', async () => {
    const user = userEvent.setup();
    render(<JsonFormatterForm />);

    fireEvent.change(screen.getByLabelText('JSON de entrada'), { target: { value: '{"b":2,"a":1}' } });
    await user.click(screen.getByRole('button', { name: 'Formatar' }));

    // `getByDisplayValue` normaliza espaço em branco por padrão, o que
    // atrapalha comparar um valor multi-linha exato — lê o value direto.
    const [, output] = screen.getAllByRole('textbox') as HTMLTextAreaElement[];
    expect(output.value).toBe('{\n  "b": 2,\n  "a": 1\n}');
  });

  it('minifies valid JSON', async () => {
    const user = userEvent.setup();
    render(<JsonFormatterForm />);

    fireEvent.change(screen.getByLabelText('JSON de entrada'), { target: { value: '{"a": 1}' } });
    await user.click(screen.getByRole('button', { name: 'Minificar' }));

    expect(screen.getByDisplayValue('{"a":1}')).toBeInTheDocument();
  });

  it('shows an error for invalid JSON', async () => {
    const user = userEvent.setup();
    render(<JsonFormatterForm />);

    fireEvent.change(screen.getByLabelText('JSON de entrada'), { target: { value: '{invalid}' } });
    await user.click(screen.getByRole('button', { name: 'Formatar' }));

    expect(await screen.findByText(/./, { selector: '.error' })).toBeInTheDocument();
  });
});
