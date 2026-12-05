export type Expense = {
  id: string;
  merchant: string;
  category: string;
  reason: string;
  source: string;
  amount: number;
  date: string;
};

export const sampleExpenses: Expense[] = [
  { id: '1', merchant: 'Swiggy', category: 'Food', reason: 'Dinner with friends', source: 'GPay', amount: 485, date: '2026-12-04' },
  { id: '2', merchant: 'Uber', category: 'Travel', reason: 'Airport cab', source: 'GPay', amount: 640, date: '2026-12-04' },
  { id: '3', merchant: 'Amazon', category: 'Shopping', reason: 'USB-C hub and desk lamp', source: 'SMS', amount: 1890, date: '2026-12-03' },
  { id: '4', merchant: 'BESCOM', category: 'Bills', reason: 'Monthly electricity bill', source: 'Statement', amount: 2840, date: '2026-12-02' },
  { id: '5', merchant: 'Blinkit', category: 'Groceries', reason: 'Fresh produce and coffee', source: 'GPay', amount: 720, date: '2026-12-01' },
  { id: '6', merchant: 'Zomato', category: 'Food', reason: 'Lunch order', source: 'GPay', amount: 365, date: '2026-11-30' },
];

export function formatINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function filterExpenses(expenses: Expense[], query: string): Expense[] {
  const search = query.trim().toLowerCase();
  if (!search) return expenses;
  return expenses.filter((expense) =>
    [expense.merchant, expense.category, expense.reason, expense.source]
      .some((value) => value.toLowerCase().includes(search)),
  );
}
