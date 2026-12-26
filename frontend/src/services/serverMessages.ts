import { getLanguage } from '../utils/i18n';

/** Mensagens de erro que o servidor devolve em português
 * (ADR-119). O que não estiver aqui aparece como veio. */
const SERVER_MESSAGES_EN: Record<string, string> = {
  'Serviço externo indisponível no momento. Tente novamente em instantes.': 'The external service is unavailable right now. Try again in a moment.',
  'Valor inválido.': 'Invalid value.',
  'CEP deve ter 8 dígitos.': 'A CEP must have 8 digits.',
  'CEP não encontrado.': 'CEP not found.',
  'CNPJ deve ter 14 caracteres.': 'A CNPJ must have 14 characters.',
  'CNPJ não encontrado.': 'CNPJ not found.',
  'Ano deve ter 4 dígitos (ex.: 2026).': 'The year must have 4 digits (e.g. 2026).',
  'Nenhum feriado encontrado para esse ano.': 'No holidays found for that year.',
  'Nenhuma marca encontrada.': 'No makes found.',
  'Nenhum modelo encontrado para essa marca.': 'No models found for that make.',
  'Nenhum ano encontrado para esse modelo.': 'No years found for that model.',
  'Não foi possível encontrar o preço para essa combinação de marca/modelo/ano.': 'No price found for that make, model and year.',
  'Escolha duas moedas diferentes.': 'Choose two different currencies.',
  'Valor deve ser um número maior que zero.': 'The amount must be a number greater than zero.',
  'Par de moedas não encontrado.': 'Currency pair not found.',
  'Endereço IP inválido.': 'Invalid IP address.',
  'IP não encontrado.': 'IP not found.',
  'Não foi possível localizar esse IP.': 'Could not locate this IP.',
  // PDF e envio de arquivos (ADR-123)
  'Erro interno do servidor': 'Internal server error.',
  'Não foi possível processar.': 'Could not process the file.',
  'Arquivo não reconhecido como um PDF válido.': 'This file was not recognized as a valid PDF.',
  'Envie pelo menos 2 arquivos PDF para juntar.': 'Send at least 2 PDF files to merge.',
  'Não foi possível juntar os PDFs. Verifique se os arquivos não estão corrompidos ou protegidos por senha.': 'Could not merge the PDFs. Check that the files are not damaged or password-protected.',
  'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou protegido por senha.': 'Could not open the PDF. Check that the file is not damaged or password-protected.',
  'Não foi possível abrir o PDF. Verifique se o arquivo não está corrompido ou já está protegido por senha.': 'Could not open the PDF. Check that the file is not damaged or already password-protected.',
  'Não foi possível abrir o PDF. Verifique se a senha está correta.': 'Could not open the PDF. Check that the password is correct.',
  'Não foi possível gerar o PDF com as páginas selecionadas.': 'Could not create the PDF with the selected pages.',
  'Não foi possível separar o PDF.': 'Could not split the PDF.',
  'Apenas imagens JPEG ou PNG podem ser convertidas em PDF.': 'Only JPEG or PNG images can be converted to PDF.',
  'Não foi possível converter a imagem em PDF.': 'Could not convert the image to PDF.',
  'Não foi possível girar as páginas do PDF.': 'Could not rotate the PDF pages.',
  'Não foi possível adicionar a marca d\'água ao PDF.': 'Could not add the watermark to the PDF.',
  'A marca d\'água aceita só letras latinas, números e sinais comuns, sem emojis.': 'The watermark only accepts Latin letters, numbers and common symbols, not emojis.',
  'Não foi possível numerar as páginas do PDF.': 'Could not number the PDF pages.',
  'Não foi possível proteger o PDF com senha.': 'Could not protect the PDF with a password.',
  'Não foi possível desbloquear o PDF.': 'Could not unlock the PDF.',
  'Não foi possível comprimir o PDF.': 'Could not compress the PDF.',
  'Não foi possível converter esta página em imagem.': 'Could not convert this page to an image.',
  'A página deve ser um número inteiro maior que zero.': 'The page must be a whole number greater than zero.',
  'Selecione ao menos uma página.': 'Select at least one page.',
  'Informe ao menos um grupo de páginas (ex.: "1-3;4-6;7").': 'Enter at least one page group (e.g. "1-3;4-6;7").',
  'O arquivo é grande demais para esta ferramenta.': 'The file is too large for this tool.',
  'Envie só um arquivo.': 'Send only one file.',
  'Arquivos demais no envio.': 'Too many files were sent.',
  'Envie um arquivo.': 'Send a file.',
  'O envio do arquivo foi interrompido ou chegou incompleto. Tente de novo.': 'The file upload was interrupted or arrived incomplete. Try again.',
};

/** Mensagens com partes variáveis (número da página, nome do grupo…). */
const PATTERNS_EN: [RegExp, (...parts: string[]) => string][] = [
  [/^Página (\d+) não existe neste PDF \(ele tem (\d+) páginas?\)\.$/, (page, total) => `Page ${page} does not exist in this PDF (it has ${total} page${total === '1' ? '' : 's'}).`],
  [/^Intervalo de páginas inválido: "(.*)"\.$/, (range) => `Invalid page range: "${range}".`],
  [/^Não entendi "(.*)"\. Use números ou intervalos como 1,3,5-7\.$/, (text) => `Could not understand "${text}". Use numbers or ranges such as 1,3,5-7.`],
  [/^No máximo (\d+) páginas por vez\.$/, (count) => `At most ${count} pages at a time.`],
  [/^No máximo (\d+) grupos por vez\.$/, (count) => `At most ${count} groups at a time.`],
  [/^Grupo (\d+) \("(.*?)"\): (.*)$/, (index, group, message) => `Group ${index} ("${group}"): ${toEnglish(message)}`],
  [/^O arquivo passa do limite de (.+) desta ferramenta\.$/, (size) => `The file is over this tool's ${size} limit.`],
  [/^Envie no máximo (\d+) arquivos\.$/, (count) => `Send at most ${count} files.`],
  [/^Arquivo não reconhecido como uma imagem válida \((.*)\)\.$/, (types) => `This file was not recognized as a valid image (${types}).`],
];

function toEnglish(message: string): string {
  if (SERVER_MESSAGES_EN[message]) return SERVER_MESSAGES_EN[message];
  for (const [pattern, translate] of PATTERNS_EN) {
    const match = pattern.exec(message);
    if (match) return translate(...match.slice(1));
  }
  return message;
}

/** Mensagem do servidor no idioma do site. */
export function translateServerMessage(message: string): string {
  return getLanguage() === 'en' ? toEnglish(message) : message;
}
