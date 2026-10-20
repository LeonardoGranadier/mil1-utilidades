import { faker } from '@faker-js/faker/locale/pt_BR';
import { formatCpf, generateFakeCpf } from './cpfCnpj';

export interface FakePerson {
  nome: string;
  cpf: string;
  email: string;
  telefone: string;
  dataNascimento: string;
  endereco: string;
  cidade: string;
  estado: string;
  cep: string;
}

/** Gera uma pessoa fictícia completa — nome, e-mail, telefone e endereço
 * vêm do `@faker-js/faker` (locale pt_BR); o CPF usa o mesmo gerador de
 * dígito verificador válido de `cpfCnpj.ts`, não o gerador de documento
 * do faker (que não segue o algoritmo brasileiro de verdade). Roda
 * inteiro no navegador — nenhum dado sai daqui, real ou fictício. */
export function generateFakePerson(): FakePerson {
  const sex = faker.person.sexType();
  const firstName = faker.person.firstName(sex);
  const lastName = faker.person.lastName();
  const state = faker.location.state();
  // Uma cidade só pra pessoa toda — antes o endereço e o campo `cidade`
  // sorteavam cidades diferentes (ex.: "…, Campinas - SP" e cidade
  // "Fortaleza"), achado ao revisar a ferramenta (ADR-079).
  const city = faker.location.city();

  return {
    nome: `${firstName} ${lastName}`,
    cpf: formatCpf(generateFakeCpf()),
    email: faker.internet.email({ firstName, lastName }).toLowerCase(),
    telefone: faker.phone.number({ style: 'national' }),
    dataNascimento: faker.date.birthdate({ min: 18, max: 80, mode: 'age' }).toLocaleDateString('pt-BR'),
    endereco: `${faker.location.streetAddress()}, ${city} - ${state}`,
    cidade: city,
    estado: state,
    cep: faker.location.zipCode('#####-###'),
  };
}
