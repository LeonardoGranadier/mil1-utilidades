import { generatePassword } from './passwordGenerator';

const ALL_TYPES = { lowercase: true, uppercase: true, numbers: true, symbols: true };

describe('generatePassword', () => {
  it('generates a password with the requested length', () => {
    const result = generatePassword({ length: 16, ...ALL_TYPES });
    expect(result.ok).toBe(true);
    expect((result as { ok: true; password: string }).password).toHaveLength(16);
  });

  it('only uses characters from the selected categories', () => {
    const result = generatePassword({ length: 20, lowercase: true, uppercase: false, numbers: false, symbols: false });
    expect(result.ok).toBe(true);
    const password = (result as { ok: true; password: string }).password;
    expect(password).toMatch(/^[a-z]+$/);
  });

  it('includes at least one character of every selected category', () => {
    // Roda várias vezes — com sorteio puro (sem a garantia), a chance de
    // todas as 4 categorias aparecerem em 8 caracteres não é 100%, então
    // rodar N vezes e falhar em qualquer uma pega a ausência da garantia.
    for (let i = 0; i < 20; i++) {
      const result = generatePassword({ length: 8, ...ALL_TYPES });
      const password = (result as { ok: true; password: string }).password;
      expect(password).toMatch(/[a-z]/);
      expect(password).toMatch(/[A-Z]/);
      expect(password).toMatch(/[0-9]/);
      expect(password).toMatch(/[!@#$%^&*()\-_=+[\]{}]/);
    }
  });

  it('produces different passwords on each call', () => {
    const a = generatePassword({ length: 16, ...ALL_TYPES });
    const b = generatePassword({ length: 16, ...ALL_TYPES });
    expect(a).not.toEqual(b);
  });

  it('rejects when no character type is selected', () => {
    const result = generatePassword({ length: 16, lowercase: false, uppercase: false, numbers: false, symbols: false });
    expect(result.ok).toBe(false);
  });

  it('rejects a length too short to fit all selected categories', () => {
    const result = generatePassword({ length: 2, ...ALL_TYPES });
    expect(result.ok).toBe(false);
  });

  it('rejects a length outside 4-128', () => {
    expect(generatePassword({ length: 3, lowercase: true, uppercase: false, numbers: false, symbols: false }).ok).toBe(false);
    expect(generatePassword({ length: 200, ...ALL_TYPES }).ok).toBe(false);
  });
});
