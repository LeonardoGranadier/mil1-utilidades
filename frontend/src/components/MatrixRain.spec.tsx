import { render } from '@testing-library/react';
import { MatrixRain } from './MatrixRain';

describe('MatrixRain', () => {
  it('renders a decorative canvas hidden from assistive technology', () => {
    const { container } = render(<MatrixRain />);
    const canvas = container.querySelector('canvas.matrix-rain');
    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
  });

  it('unmounts cleanly when the browser has no 2D canvas (jsdom)', () => {
    const { unmount } = render(<MatrixRain />);
    expect(() => unmount()).not.toThrow();
  });
});
