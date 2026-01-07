export type TransactionType = 'expense' | 'income';

export interface Bill {
  id: number;
  type: TransactionType;
  amount: number;
  category: string;
  remark: string;
  timestamp: number;
}

export interface CategoryOption {
  id: string;
  name: string;
  icon: string;
  type: TransactionType;
}

export type PeriodStats = {
  income: number;
  expense: number;
  balance: number;
};