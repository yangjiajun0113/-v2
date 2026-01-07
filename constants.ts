import { CategoryOption } from './types';

export const EXPENSE_CATEGORIES: CategoryOption[] = [
  { id: 'food', name: '餐饮', icon: '🍽️', type: 'expense' },
  { id: 'transport', name: '交通', icon: '🚌', type: 'expense' },
  { id: 'shopping', name: '购物', icon: '🛍️', type: 'expense' },
  { id: 'entertainment', name: '娱乐', icon: '🎮', type: 'expense' },
  { id: 'housing', name: '居住', icon: '🏠', type: 'expense' },
  { id: 'medical', name: '医疗', icon: '💊', type: 'expense' },
  { id: 'education', name: '教育', icon: '📚', type: 'expense' },
  { id: 'other_exp', name: '其他', icon: '📝', type: 'expense' },
];

export const INCOME_CATEGORIES: CategoryOption[] = [
  { id: 'salary', name: '工资', icon: '💰', type: 'income' },
  { id: 'bonus', name: '奖金', icon: '🧧', type: 'income' },
  { id: 'investment', name: '理财', icon: '📈', type: 'income' },
  { id: 'part_time', name: '兼职', icon: '🔨', type: 'income' },
  { id: 'other_inc', name: '其他', icon: '📝', type: 'income' },
];

export const STORAGE_KEY = 'elephant_ledger_data_v1';