import { validateCpf } from './cpfCnpj';
import { generateFakePerson } from './generateFakePerson';

describe('generateFakePerson', () => {
  it('generates a person with a checksum-valid CPF and non-empty realistic fields', () => {
    const person = generateFakePerson();

    expect(person.nome.trim().length).toBeGreaterThan(0);
    expect(validateCpf(person.cpf)).toBe(true);
    expect(person.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    expect(person.telefone.length).toBeGreaterThan(0);
    expect(person.dataNascimento).toMatch(/^\d{1,2}\/\d{1,2}\/\d{4}$/);
    expect(person.cep).toMatch(/^\d{5}-\d{3}$/);
    expect(person.cidade.length).toBeGreaterThan(0);
    expect(person.estado.length).toBeGreaterThan(0);
  });

  it('generates a different person on each call (not a fixed fixture)', () => {
    const first = generateFakePerson();
    const second = generateFakePerson();

    expect(first.cpf).not.toBe(second.cpf);
  });

  // ADR-079: antes, o endereço e o campo `cidade` sorteavam cidades diferentes.
  it('uses the same city and state in the address and in the separate fields', () => {
    for (let i = 0; i < 20; i++) {
      const person = generateFakePerson();
      expect(person.endereco.endsWith(`, ${person.cidade} - ${person.estado}`)).toBe(true);
    }
  });
});
