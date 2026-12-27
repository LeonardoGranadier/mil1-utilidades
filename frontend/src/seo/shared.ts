// Texto explicativo por ferramenta (ADR-075) — mostrado abaixo do
// formulário (`ToolAbout`) e também gerado como HTML estático no build
// (`scripts/prerender-seo.mjs`), pra página ter conteúdo indexável além do
// título/descrição. Só em português, igual às URLs/canonical (ADR-066).
//
// Todo fato aqui precisa bater com o comportamento real da ferramenta
// (limites de tamanho, formatos, opções) — conferir no backend/formulário
// antes de editar, não prometer o que a ferramenta não faz.

export type ToolSeoFaq = {
  question: string;
  answer: string;
};

export type ToolSeoContent = {
  intro: string[];
  steps: string[];
  faq: ToolSeoFaq[];
  /** Ids no formato `categoria/ferramenta`, viram links internos. */
  related: string[];
};

export const PRIVACY_FAQ: ToolSeoFaq = {
  question: 'Meus arquivos ficam guardados no servidor?',
  answer:
    'Não. O arquivo enviado é apagado assim que o processamento termina, e o resultado fica disponível para download por no máximo 10 minutos antes de ser apagado automaticamente. Nada é associado a você.',
};

// Ferramentas de imagem que rodam inteiras no navegador (`<canvas>`), sem
// upload — conferido em `utils/loadImageFile.ts` e nos formulários.
export const LOCAL_IMAGE_FAQ: ToolSeoFaq = {
  question: 'Minha imagem é enviada para algum servidor?',
  answer:
    'Não. Todo o processamento acontece no seu próprio navegador: a imagem não sai do seu aparelho. Por isso também não há limite fixo de tamanho; o limite prático é a memória do aparelho.',
};

export const IMAGE_METADATA_FAQ: ToolSeoFaq = {
  question: 'Os dados da foto (EXIF, localização) são mantidos?',
  answer:
    'Não. A imagem gerada contém só os pixels: metadados como modelo da câmera, data e localização GPS ficam de fora. Isso é bom para privacidade antes de publicar uma foto.',
};

// Transcrição/legenda: em produção o áudio vai para a API da OpenAI
// (ADR-021), o que a política de privacidade já declara — o texto precisa
// dizer o mesmo, não a resposta genérica do PRIVACY_FAQ.
export const TRANSCRIPTION_PRIVACY_FAQ: ToolSeoFaq = {
  question: 'Meu áudio fica guardado?',
  answer:
    'Não por nós: o arquivo é apagado assim que o processamento termina. Para reconhecer a fala, o áudio é enviado ao serviço de transcrição da OpenAI, sujeito à política de privacidade dela, como explicado na nossa política de privacidade. Evite enviar gravações com informações sensíveis.',
};

// Utilitários que rodam inteiros no navegador (validadores e geradores) —
// conferido em cada formulário: nenhum chama `services/`.
export const LOCAL_UTILITY_FAQ: ToolSeoFaq = {
  question: 'O que eu digito é enviado para algum servidor?',
  answer: 'Não. Esta ferramenta funciona inteira no seu navegador: nada do que você digita ou gera sai do seu aparelho.',
};

// Calculadoras de Matemática e Finanças: todos os campos passam por
// `parseNumberInput` (ADR-080), que entende o formato brasileiro.
export const DECIMAL_INPUT_FAQ: ToolSeoFaq = {
  question: 'Posso digitar os valores com vírgula e ponto, do jeito brasileiro?',
  answer:
    'Sim. "1.234,56" e "1234.56" funcionam, e "49,90" é lido como quarenta e nove reais e noventa centavos. Um ponto separando grupos de três dígitos é de milhar: "1.000" é mil. Para casas decimais, prefira a vírgula.',
};

export const PASSWORD_FAQ: ToolSeoFaq = {
  question: 'Meu PDF tem senha. Funciona?',
  answer:
    'PDFs protegidos por senha não podem ser abertos para edição. Remova a senha antes com a ferramenta Desbloquear PDF (é preciso saber a senha atual) e depois use o arquivo desbloqueado aqui.',
};
