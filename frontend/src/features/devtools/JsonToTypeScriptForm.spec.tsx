import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { JsonToTypeScriptForm } from './JsonToTypeScriptForm';

describe('JsonToTypeScriptForm', () => {
  it('generates the interface with the chosen name', async () => {
    const user = userEvent.setup();
    render(<JsonToTypeScriptForm />);
    fireEvent.change(screen.getByLabelText('JSON de exemplo'), { target: { value: '{"id":1}' } });
    fireEvent.change(screen.getByLabelText('Nome do tipo principal'), { target: { value: 'pedido' } });
    await user.click(screen.getByRole('button', { name: 'Gerar tipos' }));
    expect(screen.getByLabelText('Tipos gerados')).toHaveValue('export interface Pedido {\n  id: number;\n}');
  });

  it('points to the JSON error and drops the old result', async () => {
    const user = userEvent.setup();
    render(<JsonToTypeScriptForm />);
    fireEvent.change(screen.getByLabelText('JSON de exemplo'), { target: { value: '{"id":}' } });
    await user.click(screen.getByRole('button', { name: 'Gerar tipos' }));
    expect(screen.getByRole('alert')).toHaveTextContent('linha 1, coluna 7');
    expect(screen.queryByLabelText('Tipos gerados')).not.toBeInTheDocument();
  });
});
