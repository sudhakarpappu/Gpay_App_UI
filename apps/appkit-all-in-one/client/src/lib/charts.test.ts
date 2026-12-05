import { describe, expect, test } from 'vitest';
import { hasChartData, limitChartRows, sortDailyRows, toAreaPoints, weekdayTotals } from './charts';

describe('chart data helpers', () => {
  test('sorts daily rows chronologically without mutating the query result', () => {
    const rows = [{ day: '2026-12-04' }, { day: '2026-12-01' }, { day: '2026-12-02' }];
    expect(sortDailyRows(rows).map((row) => row.day)).toEqual(['2026-12-01', '2026-12-02', '2026-12-04']);
    expect(rows[0].day).toBe('2026-12-04');
  });

  test('limits supporting chart rows and recognizes empty chart data', () => {
    expect(limitChartRows([1, 2, 3, 4, 5, 6])).toEqual([1, 2, 3, 4, 5]);
    expect(hasChartData([])).toBe(false);
    expect(hasChartData([{ total_spent: 0 }])).toBe(false);
    expect(hasChartData([{ total_spent: 240 }])).toBe(true);
  });

  test('maps positive daily totals to drawable area points and weekday totals', () => {
    expect(toAreaPoints([{ day: '2026-12-01', total_spent: 100 }, { day: '2026-12-02', total_spent: 200 }], 100, 50)).toEqual([{ x: 0, y: 25 }, { x: 100, y: 0 }]);
    expect(weekdayTotals([{ day: '2026-12-01', total_spent: 100 }, { day: '2026-12-08', total_spent: 240 }])[2]).toBe(340);
  });
});
