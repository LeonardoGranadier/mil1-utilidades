import { fireEvent, render, screen } from '@testing-library/react';
import { MoonForm } from './MoonForm';

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-01-03T15:00:00Z') });
});
afterEach(() => vi.useRealTimers());

describe('MoonForm', () => {
  it('opens on today and lists the next phases', () => {
    render(<MoonForm />);
    expect(screen.getByRole('status')).toHaveTextContent('Lua cheia');
    expect(screen.getByRole('status')).toHaveTextContent('100% iluminada');
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('Quarto minguante');
    expect(screen.getAllByRole('listitem')).toHaveLength(8);
  });

  it('shows another date, and asks for a valid one', () => {
    render(<MoonForm />);
    fireEvent.change(screen.getByLabelText('Data'), { target: { value: '2026-01-14' } });
    expect(screen.getByRole('status')).toHaveTextContent('Minguante, quase nova');
    fireEvent.change(screen.getByLabelText('Data'), { target: { value: '' } });
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
