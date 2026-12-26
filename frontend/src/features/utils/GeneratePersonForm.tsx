import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { generateFakePerson, type FakePerson } from '../../utils/generateFakePerson';
import './GeneratePersonForm.css';

function formatPersonAsText(person: FakePerson, t: (typeof TEXT)['pt']): string {
  return [
    `${t.name}: ${person.nome}`,
    `CPF: ${person.cpf}`,
    `${t.email}: ${person.email}`,
    `${t.phone}: ${person.telefone}`,
    `${t.birth}: ${person.dataNascimento}`,
    `${t.address}: ${person.endereco}`,
    `${t.postalCode}: ${person.cep}`,
  ].join('\n');
}

const TEXT = {
  pt: {
    heading: 'Gerador de pessoas',
    first: 'Gerar pessoa',
    another: 'Gerar outra pessoa',
    name: 'Nome',
    email: 'E-mail',
    phone: 'Telefone',
    birth: 'Nascimento',
    address: 'Endereço',
    postalCode: 'CEP',
    hint: 'Dados 100% fictícios, gerados no seu navegador — não são de nenhuma pessoa real. O CPF tem dígito verificador matematicamente válido (passa em validadores), mas não corresponde a ninguém de verdade. Use só para testes, preenchimento de formulário e situações parecidas.',
  },
  en: {
    heading: 'Fake person generator',
    first: 'Generate person',
    another: 'Generate another person',
    name: 'Name',
    email: 'Email',
    phone: 'Phone',
    birth: 'Date of birth (dd/mm/yyyy)',
    address: 'Address',
    postalCode: 'CEP (postal code)',
    hint: '100% fictitious Brazilian data, made in your browser. It does not belong to any real person. The CPF (Brazilian tax ID) has a mathematically valid check digit, so it passes validators, but it was not issued to anyone. Use it only for testing, filling in forms and similar situations.',
  },
};

export function GeneratePersonForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [person, setPerson] = useState<FakePerson | null>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPerson(generateFakePerson());
  }

  return (
    <section className="generate-person-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <button type="submit">{person ? t.another : t.first}</button>
      </form>

      {person && (
        <div className="result">
          <p className="nome">{person.nome}</p>
          <dl>
            <dt>CPF</dt>
            <dd>{person.cpf}</dd>
            <dt>{t.email}</dt>
            <dd>{person.email}</dd>
            <dt>{t.phone}</dt>
            <dd>{person.telefone}</dd>
            <dt>{t.birth}</dt>
            <dd>{person.dataNascimento}</dd>
            <dt>{t.address}</dt>
            <dd>{person.endereco}</dd>
            <dt>{t.postalCode}</dt>
            <dd>{person.cep}</dd>
          </dl>
          <ShareButton key={person.cpf} text={formatPersonAsText(person, t)} />
        </div>
      )}

      <p className="hint">
        {t.hint}
      </p>
    </section>
  );
}
