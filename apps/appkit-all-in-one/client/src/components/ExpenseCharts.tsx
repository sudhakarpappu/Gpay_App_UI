import { formatINR } from '../lib/expense';
import { hasChartData, limitChartRows, sortDailyRows, toAreaPoints, weekdayTotals } from '../lib/charts';

export type DailyTotal = { day: string; total_spent: number; transaction_count: number };
export type SpendTotal = { category?: string; merchant?: string; total_spent: number; transaction_count?: number };

function ChartState({ loading, error, hasData }: { loading: boolean; error: boolean; hasData: boolean }) {
  if (loading) return <p className="vault-chart-state">Loading chart data…</p>;
  if (error) return <p className="vault-chart-state vault-chart-error">Unable to load chart data.</p>;
  if (!hasData) return <p className="vault-chart-state">No confirmed expenses in this period.</p>;
  return null;
}

export function DailySpendChart({ rows, loading, error }: { rows: DailyTotal[]; loading: boolean; error: boolean }) {
  const data = sortDailyRows(rows);
  const ready = hasChartData(data);
  const points = toAreaPoints(data, 640, 158);
  const line = points.map((point) => `${point.x},${point.y}`).join(' ');
  const area = points.length ? `0,158 ${line} 640,158` : '';
  return <div className="vault-chart vault-chart-daily"><ChartState loading={loading} error={Boolean(error)} hasData={ready}/>{ready && <svg viewBox="0 0 640 184" role="img" aria-label="Daily spending trend"><defs><linearGradient id="spendFill" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#476553" stopOpacity=".36"/><stop offset="1" stopColor="#476553" stopOpacity="0"/></linearGradient></defs><path className="vault-chart-gridline" d="M0 40H640M0 99H640M0 158H640"/><polygon points={area} fill="url(#spendFill)"/><polyline points={line} fill="none" stroke="#012d1d" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4"/>{points.map((point, index)=><circle key={data[index].day} cx={point.x} cy={point.y} r="4" fill="#012d1d"><title>{`${data[index].day}: ${formatINR(Number(data[index].total_spent))}`}</title></circle>)}</svg>}</div>;
}

export function RankedBarChart({ rows, loading, error }: { rows: SpendTotal[]; loading: boolean; error: boolean }) {
  const data = limitChartRows(rows);
  const max = Math.max(...data.map((row) => Number(row.total_spent)), 1);
  const ready = hasChartData(data);
  return <div className="vault-chart vault-ranked-chart"><ChartState loading={loading} error={Boolean(error)} hasData={ready}/>{ready && data.map((row)=><div className="vault-rank-row" key={row.category ?? row.merchant}><div className="flex justify-between gap-3"><span>{row.category ?? row.merchant}</span><b>{formatINR(Number(row.total_spent))}</b></div><div className="vault-rank-track"><div style={{ width: `${(Number(row.total_spent) / max) * 100}%` }}/></div></div>)}</div>;
}

export function CategoryDonutChart({ rows, loading, error }: { rows: SpendTotal[]; loading: boolean; error: boolean }) {
  const data = limitChartRows(rows);
  const total = data.reduce((sum, row) => sum + Number(row.total_spent), 0);
  const ready = total > 0;
  let offset = 0;
  return <div className="vault-chart vault-donut-layout"><ChartState loading={loading} error={Boolean(error)} hasData={ready}/>{ready && <><svg viewBox="0 0 42 42" role="img" aria-label="Spending split by category" className="vault-donut">{data.map((row,index)=>{const portion=Number(row.total_spent)/total*100;const circle=<circle key={row.category} cx="21" cy="21" r="15.9" fill="none" stroke={['#012d1d','#476553','#7ca88d','#b88a44','#c7e8d1'][index]} strokeWidth="5" strokeDasharray={`${portion} ${100-portion}`} strokeDashoffset={-offset}><title>{`${row.category}: ${formatINR(Number(row.total_spent))}`}</title></circle>;offset+=portion;return circle;})}</svg><div className="space-y-2 text-xs">{data.slice(0,4).map((row,index)=><div key={row.category} className="flex items-center justify-between gap-4"><span className="flex items-center gap-2"><i className="vault-chart-key" style={{backgroundColor:['#012d1d','#476553','#7ca88d','#b88a44'][index]}}/>{row.category}</span><b>{Math.round(Number(row.total_spent)/total*100)}%</b></div>)}</div></>}</div>;
}

export function WeekdaySpendChart({ rows, loading, error }: { rows: DailyTotal[]; loading: boolean; error: boolean }) {
  const totals = weekdayTotals(rows);
  const max = Math.max(...totals, 1);
  const ready = totals.some((total) => total > 0);
  return <div className="vault-chart vault-weekday-chart"><ChartState loading={loading} error={Boolean(error)} hasData={ready}/>{ready && <div className="vault-weekday-bars">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((day,index)=><div key={day}><div className="vault-weekday-track"><i style={{height:`${(totals[index]/max)*100}%`}}/></div><span>{day}</span></div>)}</div>}</div>;
}
