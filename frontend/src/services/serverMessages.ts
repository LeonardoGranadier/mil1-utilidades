/** Mensagens de erro das consultas, que o servidor devolve em português
 * (ADR-119). O que não estiver aqui aparece como veio. */
export const SERVER_MESSAGES_EN: Record<string, string> = {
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
};
