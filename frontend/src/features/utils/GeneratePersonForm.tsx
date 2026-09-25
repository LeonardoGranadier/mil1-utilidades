import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { generateFakePerson, type FakePerson } from '../../utils/generateFakePerson';
import './GeneratePersonForm.css';

function formatPersonAsText(person: FakePerson): string {
  return [
    `Nome: ${person.nome}`,
    `CPF: ${person.cpf}`,
    `E-mail: ${person.email}`,
    `Telefone: ${person.telefone}`,
    `Nascimento: ${person.dataNascimento}`,
    `Endereço: ${person.endereco}`,
    `CEP: ${person.cep}`,
  ].join('\n');
}

export function GeneratePersonForm() {
  const [person, setPerson] = useState<FakePerson | null>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPerson(generateFakePerson());
  }

  return (
    <section className="generate-person-form">
      <h3>Gerador de pessoas</h3>

      <form onSubmit={handleSubmit}>
        <button type="submit">{person ? 'Gerar outra pessoa' : 'Gerar pessoa'}</button>
      </form>

      {person && (
        <div className="result">
          <p className="nome">{person.nome}</p>
          <dl>
            <dt>CPF</dt>
            <dd>{person.cpf}</dd>
            <dt>E-mail</dt>
            <dd>{person.email}</dd>
            <dt>Telefone</dt>
            <dd>{person.telefone}</dd>
            <dt>Nascimento</dt>
            <dd>{person.dataNascimento}</dd>
            <dt>Endereço</dt>
            <dd>{person.endereco}</dd>
            <dt>CEP</dt>
            <dd>{person.cep}</dd>
          </dl>
          <ShareButton key={person.cpf} text={formatPersonAsText(person)} />
        </div>
      )}

      <p className="hint">
        Dados 100% fictícios, gerados no seu navegador — não são de nenhuma pessoa real. O CPF tem dígito
        verificador matematicamente válido (passa em validadores), mas não corresponde a ninguém de verdade. Use só
        para testes, preenchimento de formulário e situações parecidas.
      </p>
    </section>
  );
}
