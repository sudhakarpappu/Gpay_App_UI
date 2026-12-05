import { describe, expect, test } from 'vitest';
import { expenseSummary, expensesForPeriod } from './analytics';
import { sampleExpenses } from './expense';

describe('period analytics', () => {
  test('returns a different dataset for 7 and 30 day controls', () => {
    const olderExpense = { ...sampleExpenses[0], id: 'old', date: '2026-11-20' };
    expect(expensesForPeriod([...sampleExpenses, olderExpense], 7)).toHaveLength(6);
    expect(expensesForPeriod([...sampleExpenses, olderExpense], 30)).toHaveLength(7);
  });

  test('derives dashboard totals from the displayed transactions', () => {
    expect(expenseSummary(sampleExpenses)).toMatchObject({ total: 6940, count: 6, average: 1157 });
  });
});
