import { readFileSync } from 'node:fs';

// Sem os comentários, que citam `add_header`.
const config = readFileSync('nginx.conf', 'utf8').replace(/^\s*#.*$/gm, '');

describe('nginx.conf (ADR-094)', () => {
  it('sends every security header, on error pages too', () => {
    for (const name of [
      'Strict-Transport-Security',
      'X-Content-Type-Options',
      'X-Frame-Options',
      'Referrer-Policy',
      'Permissions-Policy',
      'Content-Security-Policy',
    ]) {
      expect(config).toMatch(new RegExp(`add_header ${name} "[^"]+" always;`));
    }
  });

  it('keeps the camera and location tools working', () => {
    expect(config).toContain('camera=(self), geolocation=(self)');
  });

  it('has no add_header inside a location, which would drop all the others there', () => {
    const locations = [...config.matchAll(/^ *location [^{]*\{[\s\S]*?\n {2}\}/gm)];
    expect(locations.length).toBeGreaterThan(1);
    for (const [block] of locations) expect(block).not.toContain('add_header');
  });

  it('keeps only versioned files forever, and never an error (ADR-135)', () => {
    expect(config).toContain('default "no-cache";');
    expect(config).toContain('~^/assets/ "public, max-age=31536000, immutable";');
    expect(config).toMatch(/add_header Cache-Control \$cache_control;/);
  });
});
