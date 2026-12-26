import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentType } from 'react';
import { LanguageProvider } from '../../context/LanguageProvider';
import { TOOL_TRANSLATIONS } from '../../utils/toolTranslations';
import { StorageUnitsForm } from '../productivity/StorageUnitsForm';
import { JsonToJavaForm } from './JsonToJavaForm';
import { NumberBasesForm } from './NumberBasesForm';
import { SubnetForm } from './SubnetForm';
import { XmlJsonForm } from './XmlJsonForm';

beforeEach(() => localStorage.clear());
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

const SCREENS: [string, ComponentType][] = [
  ['dev-tools/xml-json', XmlJsonForm],
  ['dev-tools/json-java', JsonToJavaForm],
  ['dev-tools/sub-rede-ipv4', SubnetForm],
  ['dev-tools/bases-numericas', NumberBasesForm],
  ['produtividade/conversor-armazenamento', StorageUnitsForm],
];
it.each(SCREENS)('%s is in English', (id, Form) => {
  localStorage.setItem('mil1:language', 'en');
  render(<LanguageProvider><Form /></LanguageProvider>);
  expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(TOOL_TRANSLATIONS[id].label);
  expect(document.body.textContent).not.toMatch(/[ãõç]|navegador/);
});

it('shows every base while typing, and explains a wrong digit', () => {
  render(<NumberBasesForm />);
  type('Número', '255');
  expect(screen.getByText('1111 1111')).toBeInTheDocument();
  expect(screen.getByText('FF')).toBeInTheDocument();
  type('Número', 'FF');
  expect(screen.getByRole('alert')).toBeInTheDocument();
});

it('drops a split that no longer fits the address', () => {
  render(<SubnetForm />);
  type('Endereço com prefixo ou máscara', '10.0.0.0/8');
  type('Dividir em redes menores', '16');
  expect(screen.getByRole('heading', { name: '256 redes /16' })).toBeInTheDocument();
  expect(screen.getByText('Mostrando as primeiras 64.')).toBeInTheDocument();
  type('Endereço com prefixo ou máscara', '10.0.0.0/24');
  expect(screen.queryByRole('heading', { level: 5 })).not.toBeInTheDocument();
});

it('explains the size Windows shows', () => {
  render(<StorageUnitsForm />);
  type('Unidade', 'TB');
  type('Valor', '1');
  expect(screen.getByText(/^No Windows, isso aparece como 931 GB/)).toBeInTheDocument();
  expect(screen.getByText('KiB', { selector: 'dt' }).nextSibling).toHaveTextContent('976.562.500');
  type('Valor', '-1');
  expect(screen.getByRole('alert')).toBeInTheDocument();
});

it('converts XML, and clears the result when the text changes', () => {
  render(<XmlJsonForm />);
  type('XML de entrada', '<a>1</a>');
  fireEvent.click(screen.getByRole('button', { name: 'Converter' }));
  expect(screen.getByLabelText('Resultado')).toHaveValue('{\n  "a": "1"\n}');
  type('XML de entrada', '<a>2');
  expect(screen.queryByLabelText('Resultado')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Converter' }));
  expect(screen.getByRole('alert')).toHaveTextContent('XML inválido');
});
