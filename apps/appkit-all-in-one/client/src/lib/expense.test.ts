import { describe, expect, test } from 'vitest';
import { filterExpenses, formatINR, type Expense } from './expense';

const rows: Expense[] = [
  { id: '1', merchant: 'Swiggy', category: 'Food', reason: 'Dinner', source: 'GPay', amount: 485, date: '2026-12-04' },
  { id: '2', merchant: 'Uber', category: 'Travel', reason: 'Airport cab', source: 'SMS', amount: 640, date: '2026-12-03' },
];

describe('expense presentation helpers', () => {
  test('formats values as Indian rupees without decimal noise', () => {
    expect(formatINR(24860)).toBe('₹24,860');
  });

  test('matches merchant, category, and reason text case-insensitively', () => {
    expect(filterExpenses(rows, 'dinner')).toEqual([rows[0]]);
    expect(filterExpenses(rows, 'TRAVEL')).toEqual([rows[1]]);
  });
});
