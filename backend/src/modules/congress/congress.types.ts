export interface Politician {
  id: number;
  name: string;
  party: string;
  state: string;
  photo: string;
  /** Página no site oficial. */
  page: string;
}

export interface ExpenseGroup {
  total: number;
  items: { name: string; value: number }[];
}

export interface Expenses {
  year: number;
  /** Cota para o exercício da atividade parlamentar. */
  quota: ExpenseGroup;
  /** Só no Senado: gastos fora da cota, como viagens oficiais. */
  others: ExpenseGroup | null;
}

export interface Vote {
  id: string;
  /** `AAAA-MM-DD` */
  date: string;
  /** "PL 3716/2026" */
  bill: string;
  summary: string;
  /** O que estava em votação naquele momento. */
  question: string;
  result: string;
  /** Como a casa registrou; `null` se não há registro da pessoa. */
  vote: string | null;
}
