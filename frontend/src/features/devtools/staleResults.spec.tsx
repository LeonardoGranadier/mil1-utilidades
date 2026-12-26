import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentType } from 'react';
import { Base64Form } from './Base64Form';
import { ColorConverterForm } from './ColorConverterForm';
import { CronToTextForm } from './CronToTextForm';
import { CssFormatterForm } from './CssFormatterForm';
import { DiffTextForm } from './DiffTextForm';
import { HtmlFormatterForm } from './HtmlFormatterForm';
import { JsFormatterForm } from './JsFormatterForm';
import { JsonCsvForm } from './JsonCsvForm';
import { JsonFormatterForm } from './JsonFormatterForm';
import { JwtDecoderForm } from './JwtDecoderForm';
import { MarkdownToHtmlForm } from './MarkdownToHtmlForm';
import { RegexTesterForm } from './RegexTesterForm';
import { SqlFormatterForm } from './SqlFormatterForm';
import { TimestampConverterForm } from './TimestampConverterForm';
import { UrlEncodeForm } from './UrlEncodeForm';
import { YamlJsonForm } from './YamlJsonForm';

const JWT = `${btoa('{"alg":"none"}')}.${btoa('{"id":1}')}.x`;
const SCREENS: [string, ComponentType, string, string][] = [
  ['base64', Base64Form, 'Codificar', 'oi'],
  ['cores', ColorConverterForm, 'Converter', '#ff0000'],
  ['cron', CronToTextForm, 'Explicar', '0 9 * * *'],
  ['css', CssFormatterForm, 'Formatar', 'a{b:c}'],
  ['diff', DiffTextForm, 'Comparar', 'a'],
  ['html', HtmlFormatterForm, 'Formatar', '<p>a</p>'],
  ['js', JsFormatterForm, 'Formatar', 'a=1'],
  ['json-csv', JsonCsvForm, 'Converter', '[{"a":1}]'],
  ['json', JsonFormatterForm, 'Formatar', '{"a":1}'],
  ['jwt', JwtDecoderForm, 'Decodificar', JWT],
  ['markdown', MarkdownToHtmlForm, 'Converter', '# a'],
  ['regex', RegexTesterForm, 'Testar', 'a'],
  ['sql', SqlFormatterForm, 'Formatar', 'select 1'],
  ['timestamp', TimestampConverterForm, 'Converter para data', '1516239022'],
  ['url', UrlEncodeForm, 'Codificar', 'a b'],
  ['yaml', YamlJsonForm, 'Converter', 'a: 1'],
];

// O resultado de um texto que já mudou era fácil de copiar por engano (ADR-127).
it.each(SCREENS)('%s: editing the text removes the old result', async (_name, Form, button, value) => {
  const { container } = render(<Form />);
  const field = screen.getAllByRole('textbox')[0];
  fireEvent.change(field, { target: { value } });
  fireEvent.click(screen.getByRole('button', { name: button }));
  await vi.waitFor(() => expect(container.querySelector('.result')).not.toBeNull());

  fireEvent.change(field, { target: { value: `${value} ` } });
  expect(container.querySelector('.result')).toBeNull();
});

it('timestamp: "Usar agora" follows the chosen unit', () => {
  render(<TimestampConverterForm />);
  fireEvent.change(screen.getByLabelText('Unidade'), { target: { value: 'milliseconds' } });
  fireEvent.click(screen.getByRole('button', { name: 'Usar agora' }));
  expect((screen.getByLabelText('Timestamp Unix') as HTMLInputElement).value).toHaveLength(13);
});
