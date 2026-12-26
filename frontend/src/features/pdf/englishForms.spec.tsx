import { render, screen } from '@testing-library/react';
import { LanguageProvider } from '../../context/LanguageProvider';
import { TOOL_TRANSLATIONS } from '../../utils/toolTranslations';
import { ImageToPdfForm } from './ImageToPdfForm';
import { PdfCompressForm } from './PdfCompressForm';
import { PdfMergeForm } from './PdfMergeForm';
import { PdfPageNumbersForm } from './PdfPageNumbersForm';
import { PdfProtectForm } from './PdfProtectForm';
import { PdfRotateForm } from './PdfRotateForm';
import { PdfSelectPagesForm } from './PdfSelectPagesForm';
import { PdfSplitForm } from './PdfSplitForm';
import { PdfToImageForm } from './PdfToImageForm';
import { PdfUnlockForm } from './PdfUnlockForm';
import { PdfWatermarkForm } from './PdfWatermarkForm';

beforeEach(() => localStorage.setItem('mil1:language', 'en'));
afterEach(() => localStorage.clear());

// O título dentro da tela é o mesmo nome em inglês usado no menu.
it.each([
  ['pdf/imagem-para-pdf', ImageToPdfForm],
  ['pdf/comprimir', PdfCompressForm],
  ['pdf/juntar', PdfMergeForm],
  ['pdf/numeracao', PdfPageNumbersForm],
  ['pdf/proteger', PdfProtectForm],
  ['pdf/girar', PdfRotateForm],
  ['pdf/paginas', PdfSelectPagesForm],
  ['pdf/separar', PdfSplitForm],
  ['pdf/pdf-para-imagem', PdfToImageForm],
  ['pdf/desbloquear', PdfUnlockForm],
  ['pdf/marca-dagua', PdfWatermarkForm],
] as const)('%s is in English', (id, Form) => {
  const { container } = render(
    <LanguageProvider>
      <Form />
    </LanguageProvider>,
  );
  expect(screen.getByRole('heading', { name: TOOL_TRANSLATIONS[id].label })).toBeInTheDocument();
  expect(container.innerHTML).not.toMatch(/[ãçõ]|Arquivo|Senha|Baixar|ex\.:/);
});
