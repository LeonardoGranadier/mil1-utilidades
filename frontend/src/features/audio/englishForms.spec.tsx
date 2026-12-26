import { render, screen } from '@testing-library/react';
import { LanguageProvider } from '../../context/LanguageProvider';
import { TOOL_TRANSLATIONS } from '../../utils/toolTranslations';
import { ConvertAudioForm } from './ConvertAudioForm';
import { NormalizeAudioForm } from './NormalizeAudioForm';
import { SubtitleForm } from './SubtitleForm';
import { TranscribeAudioForm } from './TranscribeAudioForm';

beforeEach(() => localStorage.setItem('mil1:language', 'en'));
afterEach(() => localStorage.clear());

// O título dentro da tela é o mesmo nome em inglês usado no menu.
it.each([
  ['audio-video/converter-audio', ConvertAudioForm],
  ['audio-video/normalizar-audio', NormalizeAudioForm],
  ['audio-video/gerar-legenda', SubtitleForm],
  ['audio-video/transcrever', TranscribeAudioForm],
] as const)('%s is in English', (id, Form) => {
  const { container } = render(
    <LanguageProvider>
      <Form />
    </LanguageProvider>,
  );
  expect(screen.getByRole('heading', { name: TOOL_TRANSLATIONS[id].label })).toBeInTheDocument();
  expect(container.innerHTML).not.toMatch(/[ãçõ]|Arquivo|Idioma|Baixar|ex\.:/);
});
