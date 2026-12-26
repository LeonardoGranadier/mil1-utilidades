import { apiGet } from './api';

export type House = 'deputies' | 'senators';

export interface Politician {
  id: number;
  name: string;
  party: string;
  state: string;
  photo: string;
  page: string;
}

export interface ExpenseGroup {
  total: number;
  items: { name: string; value: number }[];
}

export interface Expenses {
  year: number;
  quota: ExpenseGroup;
  others: ExpenseGroup | null;
}

export interface Vote {
  id: string;
  date: string;
  bill: string;
  summary: string;
  question: string;
  result: string;
  vote: string | null;
}

export const getPoliticians = (house: House) => apiGet<Politician[]>(`/congress/${house}`);
export const getExpenses = (house: House, id: number, year: number) => apiGet<Expenses>(`/congress/${house}/${id}/expenses/${year}`);
export const getVotes = (house: House, id: number) => apiGet<Vote[]>(`/congress/${house}/${id}/votes`);
