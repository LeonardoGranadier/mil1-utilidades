import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TimestampConverterForm } from './TimestampConverterForm';

describe('TimestampConverterForm', () => {
  it('converts a Unix timestamp (seconds) to a date', async () => {
    const user = userEvent.setup();
    render(<TimestampConverterForm />);

    await user.type(screen.getByLabelText('Timestamp Unix'), '1516239022');
    await user.click(screen.getByRole('button', { name: 'Converter para data' }));

    expect(await screen.findByText('2018-01-18T01:30:22.000Z')).toBeInTheDocument();
  });

  it('converts a date to a Unix timestamp', async () => {
    const user = userEvent.setup();
    render(<TimestampConverterForm />);

    await user.type(screen.getByLabelText(/^Data \(/), '2018-01-18T01:30:22.000Z');
    await user.click(screen.getByRole('button', { name: 'Converter para timestamp' }));

    expect(await screen.findByText('1516239022')).toBeInTheDocument();
  });

  it('fills the Unix input with the current timestamp', async () => {
    const user = userEvent.setup();
    render(<TimestampConverterForm />);

    await user.click(screen.getByRole('button', { name: 'Usar agora' }));

    const input = screen.getByLabelText('Timestamp Unix') as HTMLInputElement;
    expect(input.value).toMatch(/^\d+$/);
    expect(Number(input.value)).toBeGreaterThan(0);
  });

  it('shows an error for an invalid timestamp', async () => {
    const user = userEvent.setup();
    render(<TimestampConverterForm />);

    await user.type(screen.getByLabelText('Timestamp Unix'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Converter para data' }));

    expect(await screen.findByText(/./, { selector: '.error' })).toBeInTheDocument();
  });
});

// ADR-089
describe('TimestampConverterForm (formato brasileiro)', () => {
  it('reads 01/02/2024 as February 1st and shows the date it read', async () => {
    const user = userEvent.setup();
    render(<TimestampConverterForm />);

    await user.type(screen.getByLabelText(/^Data \(/), '01/02/2024 14:30');
    await user.click(screen.getByRole('button', { name: 'Converter para timestamp' }));

    expect(screen.getByText('01/02/2024, 14:30:00')).toBeInTheDocument();
    expect(screen.getByText(String(new Date(2024, 1, 1, 14, 30).getTime() / 1000))).toBeInTheDocument();
  });

  it('warns when a millisecond timestamp is read as seconds', async () => {
    const user = userEvent.setup();
    render(<TimestampConverterForm />);

    await user.type(screen.getByLabelText('Timestamp Unix'), '1700000000000');
    await user.click(screen.getByRole('button', { name: 'Converter para data' }));

    expect(screen.getByText(/parece estar em milissegundos/)).toBeInTheDocument();
  });
});
