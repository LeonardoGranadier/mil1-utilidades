import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageToggle } from './LanguageToggle';

describe('LanguageToggle', () => {
  it('marks the current language as pressed', () => {
    render(<LanguageToggle language="pt" onChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'PT' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('calls onChange with the clicked language', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<LanguageToggle language="pt" onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: 'EN' }));

    expect(onChange).toHaveBeenCalledWith('en');
  });
});
