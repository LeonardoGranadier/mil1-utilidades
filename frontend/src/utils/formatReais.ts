/** "R$ 1.250,50" com espaço comum: o `Intl` usa espaço não separável, que a
 * fonte padrão do PDF não tem. */
export function formatReais(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\s/g, ' ');
}
