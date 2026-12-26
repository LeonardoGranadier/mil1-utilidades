import { render, screen } from '@testing-library/react';
import { LanguageProvider } from '../../context/LanguageProvider';
import { TOOL_TRANSLATIONS } from '../../utils/toolTranslations';
import { ConvertVideoForm } from './ConvertVideoForm';
import { ExtractAudioForm } from './ExtractAudioForm';
import { ExtractFrameForm } from './ExtractFrameForm';
import { MergeMediaForm } from './MergeMediaForm';
import { MuteVideoForm } from './MuteVideoForm';
import { SpeedMediaForm } from './SpeedMediaForm';
import { TrimMediaForm } from './TrimMediaForm';
import { VideoToGifForm } from './VideoToGifForm';

beforeEach(() => localStorage.setItem('mil1:language', 'en'));
afterEach(() => localStorage.clear());

// O título dentro da tela é o mesmo nome em inglês usado no menu.
it.each([
  ['audio-video/converter-video', ConvertVideoForm],
  ['audio-video/extrair-audio', ExtractAudioForm],
  ['audio-video/extrair-frame', ExtractFrameForm],
  ['audio-video/juntar-media', MergeMediaForm],
  ['audio-video/remover-audio', MuteVideoForm],
  ['audio-video/velocidade-media', SpeedMediaForm],
  ['audio-video/cortar-media', TrimMediaForm],
  ['audio-video/video-para-gif', VideoToGifForm],
] as const)('%s is in English', (id, Form) => {
  const { container } = render(
    <LanguageProvider>
      <Form />
    </LanguageProvider>,
  );
  expect(screen.getByRole('heading', { name: TOOL_TRANSLATIONS[id].label })).toBeInTheDocument();
  expect(container.innerHTML).not.toMatch(/[ãçõ]|Arquivo|Idioma|Baixar|ex\.:/);
});
