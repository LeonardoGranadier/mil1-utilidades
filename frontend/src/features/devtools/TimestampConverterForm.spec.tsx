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

    await user.type(screen.getByLabelText(/Data \(aceita ISO/), '2018-01-18T01:30:22.000Z');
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
