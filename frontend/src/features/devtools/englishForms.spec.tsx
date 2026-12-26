import { render, screen } from '@testing-library/react';
import { LanguageProvider } from '../../context/LanguageProvider';
import { TOOL_TRANSLATIONS } from '../../utils/toolTranslations';
import { Base64Form } from './Base64Form';
import { CaseConverterForm } from './CaseConverterForm';
import { ColorConverterForm } from './ColorConverterForm';
import { CronToTextForm } from './CronToTextForm';
import { CssFormatterForm } from './CssFormatterForm';
import { DiffTextForm } from './DiffTextForm';
import { HashGeneratorForm } from './HashGeneratorForm';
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
import { UuidGeneratorForm } from './UuidGeneratorForm';
import { YamlJsonForm } from './YamlJsonForm';

beforeEach(() => localStorage.setItem('mil1:language', 'en'));
afterEach(() => localStorage.clear());

// O título dentro da tela é o mesmo nome em inglês usado no menu.
it.each([
  ['dev-tools/json-formatter', JsonFormatterForm],
  ['dev-tools/json-csv', JsonCsvForm],
  ['dev-tools/yaml-json', YamlJsonForm],
  ['dev-tools/base64', Base64Form],
  ['dev-tools/url-encode', UrlEncodeForm],
  ['dev-tools/jwt-decoder', JwtDecoderForm],
  ['dev-tools/uuid-generator', UuidGeneratorForm],
  ['dev-tools/hash-generator', HashGeneratorForm],
  ['dev-tools/regex-tester', RegexTesterForm],
  ['dev-tools/timestamp-converter', TimestampConverterForm],
  ['dev-tools/color-converter', ColorConverterForm],
  ['dev-tools/case-converter', CaseConverterForm],
  ['dev-tools/cron-to-text', CronToTextForm],
  ['dev-tools/diff-texto', DiffTextForm],
  ['dev-tools/html-formatter', HtmlFormatterForm],
  ['dev-tools/css-formatter', CssFormatterForm],
  ['dev-tools/js-formatter', JsFormatterForm],
  ['dev-tools/sql-formatter', SqlFormatterForm],
  ['dev-tools/markdown-to-html', MarkdownToHtmlForm],
] as const)('%s is in English', (id, Form) => {
  const { container } = render(
    <LanguageProvider>
      <Form />
    </LanguageProvider>,
  );
  expect(screen.getByRole('heading', { name: TOOL_TRANSLATIONS[id].label })).toBeInTheDocument();
  expect(container.innerHTML).not.toMatch(/[ãçõ]|Texto|Formatar|Baixar|ex\.:/);
});
