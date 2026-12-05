import { useAnalyticsQuery, useGenieChat } from '@databricks/appkit-ui/react';
import { sql } from '@databricks/appkit-ui/js';
import { useState } from 'react';
import { BarChart3, ReceiptText, Search, Send, Sparkles, WalletCards } from 'lucide-react';
import { CategoryDonutChart, DailySpendChart, RankedBarChart, WeekdaySpendChart, type DailyTotal, type SpendTotal } from '../components/ExpenseCharts';
import { type Period } from '../lib/analytics';
import { formatINR } from '../lib/expense';

type MetricRow = { total_spent: number; transaction_count: number; average_expense: number; largest_expense: number };
type TransactionRow = { expense_id: string; merchant: string; category: string; reason: string | null; source: string; amount: number; transaction_timestamp: string };

function Card({ label, value, note, Icon }: { label: string; value: string; note: string; Icon: typeof WalletCards }) {
  return <article className="vault-card p-5"><div className="flex justify-between"><div><p className="vault-kicker m-0">{label}</p><p className="vault-amount mb-0 mt-2 text-3xl font-semibold">{value}</p><p className="mt-2 text-xs vault-muted">{note}</p></div><div className="rounded-xl bg-[#e4ece6] p-3 text-[#276749] dark:bg-[#304d3c] dark:text-[#a5d0b9]"><Icon size={21}/></div></div></article>;
}

function ChartGrid({ days, insights = false }: { days: number; insights?: boolean }) {
  const daily = useAnalyticsQuery('expense_daily_totals', { days: sql.number(days) });
  const categories = useAnalyticsQuery('expense_category_totals', { days: sql.number(days) });
  const merchants = useAnalyticsQuery('expense_merchant_totals', { days: sql.number(days) });
  const dailyRows = (daily.data as DailyTotal[] | undefined) ?? [];
  const categoryRows = (categories.data as SpendTotal[] | undefined) ?? [];
  const merchantRows = (merchants.data as SpendTotal[] | undefined) ?? [];
  return <section className="vault-chart-grid mt-5">
    <article className="vault-card vault-chart-hero p-6"><h2 className="m-0 text-lg font-semibold">{insights ? 'Spending trend · ' + days + ' days' : 'Spending rhythm'}</h2><p className="mt-1 text-sm vault-muted">Daily confirmed spend</p><DailySpendChart rows={dailyRows} loading={daily.loading} error={Boolean(daily.error)}/></article>
    <article className="vault-card p-6"><h2 className="m-0 text-lg font-semibold">{insights ? 'Category share' : 'Category split'}</h2><p className="mt-1 text-sm vault-muted">Where your money went</p><CategoryDonutChart rows={categoryRows} loading={categories.loading} error={Boolean(categories.error)}/></article>
    <article className="vault-card p-6"><h2 className="m-0 text-lg font-semibold">{insights ? 'Category ranking' : 'Top merchants'}</h2><p className="mt-1 text-sm vault-muted">{insights ? 'Highest spend first' : 'Highest confirmed spend'}</p><RankedBarChart rows={insights ? categoryRows : merchantRows} loading={insights ? categories.loading : merchants.loading} error={Boolean(insights ? categories.error : merchants.error)}/></article>
    <article className="vault-card p-6">{insights ? <><h2 className="m-0 text-lg font-semibold">Merchant ranking</h2><p className="mt-1 text-sm vault-muted">Where purchases add up</p><RankedBarChart rows={merchantRows} loading={merchants.loading} error={Boolean(merchants.error)}/></> : <><h2 className="m-0 text-lg font-semibold">Weekly rhythm</h2><p className="mt-1 text-sm vault-muted">Spend by day of week</p><WeekdaySpendChart rows={dailyRows} loading={daily.loading} error={Boolean(daily.error)}/></>}</article>
  </section>;
}

export function LiveOverview() {
  const { data, loading, error } = useAnalyticsQuery('current_month_expense_summary');
  const remote = (data as MetricRow[] | undefined)?.[0];
  const value = (amount: number | undefined) => loading ? 'Loading…' : error || !remote ? '—' : formatINR(Number(amount));
  return <><div className="mb-7"><p className="vault-kicker">Live expense tracker</p><h1 className="m-0 text-3xl font-semibold sm:text-4xl">Good evening, Sudhakar</h1><p className="mt-2 text-sm vault-muted">This calendar month · confirmed expenses from Databricks.</p></div><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Card label="This month" value={value(remote?.total_spent)} note="Confirmed spending" Icon={WalletCards}/><Card label="Transactions" value={loading ? 'Loading…' : error || !remote ? '—' : String(remote.transaction_count)} note="Confirmed expenses" Icon={ReceiptText}/><Card label="Average expense" value={value(remote?.average_expense)} note="Per transaction" Icon={BarChart3}/><Card label="Largest expense" value={value(remote?.largest_expense)} note="Highest confirmed payment" Icon={Sparkles}/></section>{error && <p className="mt-4 text-sm text-red-600">Unable to load Databricks expenses. Check the warehouse and table permission.</p>}<ChartGrid days={0}/></>;
}

export function LiveInsights() {
  const [period, setPeriod] = useState<Period>(30);
  const { data, loading, error } = useAnalyticsQuery('expense_summary', { days: sql.number(period) });
  const remote = (data as MetricRow[] | undefined)?.[0];
  const value = (amount: number | undefined) => loading ? 'Loading…' : error || !remote ? '—' : formatINR(Number(amount));
  return <><div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h1 className="m-0 text-3xl font-semibold sm:text-4xl">Spending insights</h1><p className="mt-2 text-sm vault-muted">Every chart updates with the selected period.</p></div><div className="flex rounded-xl bg-[#e4ece6] p-1 dark:bg-[#304d3c]">{([7, 30, 90] as Period[]).map((day) => <button key={day} onClick={() => setPeriod(day)} className={period === day ? 'rounded-lg px-3 py-1.5 text-xs font-semibold bg-[#012d1d] text-white dark:bg-[#a5d0b9] dark:text-[#0e3727]' : 'rounded-lg px-3 py-1.5 text-xs font-semibold vault-muted'}>{day} days</button>)}</div></div><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Card label="Total spent" value={value(remote?.total_spent)} note={'Last ' + period + ' days'} Icon={WalletCards}/><Card label="Transactions" value={loading ? 'Loading…' : error || !remote ? '—' : String(remote.transaction_count)} note={'Last ' + period + ' days'} Icon={ReceiptText}/><Card label="Average expense" value={value(remote?.average_expense)} note="Per transaction" Icon={BarChart3}/><Card label="Largest expense" value={value(remote?.largest_expense)} note="Highest payment" Icon={Sparkles}/></section>{error && <p className="mt-4 text-sm text-red-600">Unable to load Databricks expenses. Check the warehouse and table permission.</p>}<ChartGrid days={period} insights/></>;
}

export function LiveTransactions() {
  const [search, setSearch] = useState('');
  const { data, loading, error } = useAnalyticsQuery('expense_transactions');
  const rows = (data as TransactionRow[] | undefined)?.filter((row) => [row.merchant, row.category, row.reason ?? '', row.source].some((value) => value.toLowerCase().includes(search.toLowerCase()))) ?? [];
  return <><div className="mb-7"><h1 className="m-0 text-3xl font-semibold sm:text-4xl">Transactions</h1><p className="mt-2 text-sm vault-muted">Confirmed expenses pulled from Databricks.</p></div><label className="relative mb-5 block"><Search className="absolute left-3 top-3 text-[#59645d]" size={17}/><input className="vault-input pl-10" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search merchant, category, reason, or source"/></label><div className="vault-card overflow-hidden"><table className="vault-table"><thead><tr><th>Merchant</th><th>Category</th><th>Reason</th><th>Source</th><th>Date</th><th className="text-right">Amount</th></tr></thead><tbody>{rows.map((row) => <tr key={row.expense_id}><td className="font-semibold">{row.merchant}</td><td><span className="vault-badge">{row.category}</span></td><td className="vault-muted">{row.reason ?? '—'}</td><td className="vault-muted">{row.source}</td><td className="vault-muted">{new Date(row.transaction_timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</td><td className="vault-amount text-right font-semibold">{formatINR(Number(row.amount))}</td></tr>)}</tbody></table>{loading && <p className="p-8 text-center vault-muted">Loading transactions from Databricks…</p>}{error && <p className="p-8 text-center text-red-600">Unable to load transactions. Check the warehouse and table permission.</p>}{!loading && !error && !rows.length && <p className="p-8 text-center vault-muted">No matching confirmed expenses.</p>}</div></>;
}

export function InteractiveGenie() {
  const { messages, sendMessage, status } = useGenieChat({ alias: 'default' });
  const [draft, setDraft] = useState('');
  const ask = (prompt: string) => { setDraft(''); void sendMessage(prompt); };
  const prompts = ['How much did I spend this month?', 'What were my top categories last month?', 'Where did I spend the most in the last 30 days?', 'Compare this month with last month.'];
  return <><div className="mb-7"><p className="vault-kicker">Databricks AI/BI Genie</p><h1 className="m-0 text-3xl font-semibold sm:text-4xl">Ask anything about your spending</h1><p className="mt-2 text-sm vault-muted">Suggested questions submit directly to your Genie Agent.</p></div><div className="grid gap-5 xl:grid-cols-[.9fr_1.6fr]"><aside className="vault-card p-6"><div className="flex gap-2"><Sparkles size={18} className="text-[#b88a44]"/><b>Try asking</b></div><div className="mt-5 space-y-2">{prompts.map((prompt) => <button key={prompt} onClick={() => ask(prompt)} className="w-full rounded-xl border border-[#c1c8c2]/70 bg-transparent p-3 text-left text-sm dark:border-[#414844]">{prompt}</button>)}</div></aside><article className="vault-card flex min-h-[600px] flex-col p-5"><div className="flex-1 space-y-3 overflow-auto">{messages.length === 0 ? <p className="mt-12 text-center text-sm vault-muted">Choose a suggested question or ask Genie anything about your confirmed expenses.</p> : messages.map((message) => <div key={message.id} className="rounded-xl bg-[#f1f5ec] p-3 text-sm dark:bg-[#262b26]">{message.content}</div>)}</div><form className="mt-4 flex gap-2" onSubmit={(event) => { event.preventDefault(); if (draft.trim()) ask(draft); }}><input className="vault-input" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask about your spending…"/><button className="vault-button" disabled={status !== 'idle'} aria-label="Send question"><Send size={17}/></button></form></article></div></>;
}
