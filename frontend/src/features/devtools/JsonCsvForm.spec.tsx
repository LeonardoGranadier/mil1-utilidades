import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { JsonCsvForm } from './JsonCsvForm';

// `fireEvent.change` para o conteúdo JSON/CSV: `{}`/`[]` têm significado
// especial em `userEvent.type` (ver JsonFormatterForm.spec.tsx).
describe('JsonCsvForm', () => {
  it('converts JSON to CSV by default', async () => {
    const user = userEvent.setup();
    render(<JsonCsvForm />);

    fireEvent.change(screen.getByLabelText('JSON de entrada'), { target: { value: '[{"nome":"Ana"}]' } });
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    // `getByDisplayValue` normaliza espaço em branco (colapsa quebras de
    // linha), o que atrapalha comparar um resultado multi-linha exato.
    const [, output] = screen.getAllByRole('textbox') as HTMLTextAreaElement[];
    expect(output.value).toBe('nome\nAna');
  });

  it('converts CSV to JSON when direction is switched', async () => {
    const user = userEvent.setup();
    render(<JsonCsvForm />);

    await user.selectOptions(screen.getByLabelText('Direção'), 'csv-to-json');
    await user.type(screen.getByLabelText('CSV de entrada'), 'nome\nAna');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    const [, output] = screen.getAllByRole('textbox') as HTMLTextAreaElement[];
    expect(output.value).toBe(JSON.stringify([{ nome: 'Ana' }], null, 2));
  });

  it('shows an error for invalid input', async () => {
    const user = userEvent.setup();
    render(<JsonCsvForm />);

    fireEvent.change(screen.getByLabelText('JSON de entrada'), { target: { value: '{"not":"an array"}' } });
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText(/./, { selector: '.error' })).toBeInTheDocument();
  });
});
