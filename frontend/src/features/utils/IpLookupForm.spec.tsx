import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getIpLocation } from '../../services/utilities';
import { IpLookupForm } from './IpLookupForm';

vi.mock('../../services/utilities', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/utilities')>();
  return { ...actual, getIpLocation: vi.fn() };
});

const getIpLocationMock = vi.mocked(getIpLocation);

describe('IpLookupForm', () => {
  afterEach(() => {
    getIpLocationMock.mockReset();
  });

  it('looks up an IP and shows its location', async () => {
    getIpLocationMock.mockResolvedValue({
      ip: '8.8.8.8',
      type: 'IPv4',
      country: 'United States',
      countryCode: 'US',
      region: 'California',
      city: 'San Jose',
      latitude: 37.3393939,
      longitude: -121.8949553,
      timezoneId: 'America/Los_Angeles',
      isp: 'Google LLC',
    });
    const user = userEvent.setup();
    render(<IpLookupForm />);

    await user.type(screen.getByLabelText('Endereço IP'), '8.8.8.8');
    await user.click(screen.getByRole('button', { name: 'Consultar' }));

    expect(await screen.findByText('San Jose, California — United States')).toBeInTheDocument();
    expect(screen.getByText('Provedor: Google LLC')).toBeInTheDocument();
    expect(getIpLocationMock).toHaveBeenCalledWith('8.8.8.8');
  });

  it('shows the backend error message on failure', async () => {
    getIpLocationMock.mockRejectedValue(new Error('Endereço IP inválido.'));
    const user = userEvent.setup();
    render(<IpLookupForm />);

    await user.type(screen.getByLabelText('Endereço IP'), 'not-an-ip');
    await user.click(screen.getByRole('button', { name: 'Consultar' }));

    expect(await screen.findByText('Endereço IP inválido.')).toBeInTheDocument();
  });
});
