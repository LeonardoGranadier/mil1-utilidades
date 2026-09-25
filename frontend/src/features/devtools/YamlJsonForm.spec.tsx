import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { YamlJsonForm } from './YamlJsonForm';

describe('YamlJsonForm', () => {
  it('converts YAML to JSON by default', async () => {
    const user = userEvent.setup();
    render(<YamlJsonForm />);

    fireEvent.change(screen.getByLabelText('YAML de entrada'), { target: { value: 'a: 1\nb: 2' } });
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    const [, output] = screen.getAllByRole('textbox') as HTMLTextAreaElement[];
    expect(output.value).toBe('{\n  "a": 1,\n  "b": 2\n}');
  });

  it('converts JSON to YAML when the direction is switched', async () => {
    const user = userEvent.setup();
    render(<YamlJsonForm />);

    await user.selectOptions(screen.getByLabelText('Direção'), 'json-to-yaml');
    fireEvent.change(screen.getByLabelText('JSON de entrada'), { target: { value: '{"a":1}' } });
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    const [, output] = screen.getAllByRole('textbox') as HTMLTextAreaElement[];
    expect(output.value).toBe('a: 1\n');
  });

  it('shows a friendly error for invalid YAML', async () => {
    const user = userEvent.setup();
    render(<YamlJsonForm />);

    fireEvent.change(screen.getByLabelText('YAML de entrada'), { target: { value: 'a: [1,2' } });
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText('YAML inválido — não foi possível converter.')).toBeInTheDocument();
  });
});
