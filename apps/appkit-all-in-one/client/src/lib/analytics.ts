import type { Expense } from './expense';

export type Period = 7 | 30 | 90;

export function expensesForPeriod(expenses: Expense[], days: Period, end = new Date('2026-12-05T23:59:59Z')): Expense[] {
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - days + 1);
  return expenses.filter((expense) => new Date(`${expense.date}T00:00:00Z`) >= start);
}

export function expenseSummary(expenses: Expense[]) {
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const largest = expenses.reduce<Expense | null>((largestExpense, expense) => !largestExpense || expense.amount > largestExpense.amount ? expense : largestExpense, null);
  return { total, count: expenses.length, average: expenses.length ? Math.round(total / expenses.length) : 0, largest };
}
