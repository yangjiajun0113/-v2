import { Bill } from '../types';
import { STORAGE_KEY } from '../constants';

export const getBills = (): Bill[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data);
  } catch (e) {
    console.error('Failed to load bills', e);
    return [];
  }
};

export const saveBills = (bills: Bill[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bills));
  } catch (e) {
    console.error('Failed to save bills', e);
  }
};

export const addBill = (bill: Omit<Bill, 'id'>): Bill[] => {
  const bills = getBills();
  const newBill: Bill = {
    ...bill,
    id: Date.now(), // Use timestamp as simple ID
  };
  const updatedBills = [newBill, ...bills];
  saveBills(updatedBills);
  return updatedBills;
};

export const deleteBill = (id: number): Bill[] => {
  const bills = getBills();
  const updatedBills = bills.filter(b => b.id !== id);
  saveBills(updatedBills);
  return updatedBills;
};

export const updateBill = (updatedBill: Bill): Bill[] => {
  const bills = getBills();
  const updatedBills = bills.map(b => (b.id === updatedBill.id ? updatedBill : b));
  saveBills(updatedBills);
  return updatedBills;
};