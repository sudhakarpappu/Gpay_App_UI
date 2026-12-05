type DailyRow = { day: string };

export function sortDailyRows<T extends DailyRow>(rows: T[]): T[] {
  return [...rows].sort((left, right) => new Date(left.day).getTime() - new Date(right.day).getTime());
}

export function limitChartRows<T>(rows: T[], count = 5): T[] {
  return rows.slice(0, count);
}

export function hasChartData(rows: Array<{ total_spent?: number }>): boolean {
  return rows.some((row) => Number(row.total_spent ?? 0) > 0);
}

export function toAreaPoints(rows: Array<{ total_spent: number; day?: string }>, width: number, height: number): Array<{ x: number; y: number }> {
  const max = Math.max(...rows.map((row) => Number(row.total_spent)), 1);
  return rows.map((row, index) => ({
    x: rows.length === 1 ? width / 2 : (width / (rows.length - 1)) * index,
    y: height - (Number(row.total_spent) / max) * height,
  }));
}

export function weekdayTotals(rows: Array<{ day: string; total_spent: number }>): number[] {
  return rows.reduce((totals, row) => {
    totals[new Date(`${row.day}T00:00:00Z`).getUTCDay()] += Number(row.total_spent);
    return totals;
  }, Array<number>(7).fill(0));
}
