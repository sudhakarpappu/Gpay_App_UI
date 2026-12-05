import { useAnalyticsQuery, useGenieChat } from '@databricks/appkit-ui/react';
import { sql } from '@databricks/appkit-ui/js';
import { useMemo, useState } from 'react';
import { BarChart3, ReceiptText, Send, Sparkles, WalletCards } from 'lucide-react';
import { expenseSummary, expensesForPeriod, type Period } from '../lib/analytics';
import { formatINR, sampleExpenses } from '../lib/expense';

type MetricRow = { total_spent: number; transaction_count: number; average_expense: number; largest_expense: number };
function Card({ label, value, note, Icon }: { label:string; value:string; note:string; Icon:typeof WalletCards }) { return <article className="vault-card p-5"><div className="flex justify-between"><div><p className="vault-kicker m-0">{label}</p><p className="vault-amount mb-0 mt-2 text-3xl font-semibold">{value}</p><p className="mt-2 text-xs vault-muted">{note}</p></div><div className="rounded-xl bg-[#e4ece6] p-3 text-[#276749] dark:bg-[#304d3c] dark:text-[#a5d0b9]"><Icon size={21}/></div></div></article> }
function Trend({ period }: { period: Period }) { const paths:Record<Period,string>={7:'M20 150L130 120L240 145L350 85L460 120L570 72L700 105',30:'M20 175L100 152L180 164L260 104L340 135L420 72L500 114L580 60L700 92',90:'M20 138L130 112L240 128L350 94L460 110L570 67L700 82'}; return <div className="h-56"><svg viewBox="0 0 720 230" className="h-full w-full" role="img" aria-label={`${period} day spending trend`}><path d={`${paths[period]} L700 215L20 215Z`} fill="#476553" opacity=".16"/><path d={paths[period]} fill="none" stroke="#012d1d" strokeWidth="4" strokeLinecap="round"/></svg></div> }

export function LiveOverview() {
  const local = expenseSummary(sampleExpenses);
  const { data } = useAnalyticsQuery('expense_summary', { days: sql.number(30) });
  const remote = (data as MetricRow[] | undefined)?.[0];
  const stats = remote ? { total: Number(remote.total_spent), count: Number(remote.transaction_count), average: Number(remote.average_expense), largest: Number(remote.largest_expense) } : local;
  const largest = typeof stats.largest === 'number' ? stats.largest : stats.largest?.amount ?? 0;
  return <><div className="mb-7"><p className="vault-kicker">Live expense tracker</p><h1 className="m-0 text-3xl font-semibold sm:text-4xl">Good evening, Sudhakar</h1><p className="mt-2 text-sm vault-muted">Figures are calculated from confirmed expenses in Databricks.</p></div><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Card label="This month" value={formatINR(stats.total)} note="Confirmed spending" Icon={WalletCards}/><Card label="Transactions" value={String(stats.count)} note="Confirmed expenses" Icon={ReceiptText}/><Card label="Average expense" value={formatINR(stats.average)} note="Per transaction" Icon={BarChart3}/><Card label="Largest expense" value={formatINR(largest)} note="Highest confirmed payment" Icon={Sparkles}/></section><article className="vault-card mt-5 p-6"><h2 className="m-0 text-lg font-semibold">Spending rhythm</h2><p className="mt-1 text-sm vault-muted">Last 30 days</p><Trend period={30}/></article></>;
}

export function LiveInsights() {
  const [period,setPeriod]=useState<Period>(30);
  const local=useMemo(()=>expenseSummary(expensesForPeriod(sampleExpenses,period)),[period]);
  const { data }=useAnalyticsQuery('expense_summary',{days:sql.number(period)});
  const remote=(data as MetricRow[]|undefined)?.[0];
  const stats=remote?{total:Number(remote.total_spent),count:Number(remote.transaction_count),average:Number(remote.average_expense),largest:Number(remote.largest_expense)}:local;
  const largest = typeof stats.largest === 'number' ? stats.largest : stats.largest?.amount ?? 0;
  return <><div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h1 className="m-0 text-3xl font-semibold sm:text-4xl">Spending insights</h1><p className="mt-2 text-sm vault-muted">The selected period changes every metric and the trend below.</p></div><div className="flex rounded-xl bg-[#e4ece6] p-1 dark:bg-[#304d3c]">{([7,30,90] as Period[]).map(day=><button key={day} onClick={()=>setPeriod(day)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${period===day?'bg-[#012d1d] text-white dark:bg-[#a5d0b9] dark:text-[#0e3727]':'vault-muted'}`}>{day} days</button>)}</div></div><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Card label="Total spent" value={formatINR(stats.total)} note={`Last ${period} days`} Icon={WalletCards}/><Card label="Transactions" value={String(stats.count)} note={`Last ${period} days`} Icon={ReceiptText}/><Card label="Average expense" value={formatINR(stats.average)} note="Per transaction" Icon={BarChart3}/><Card label="Largest expense" value={formatINR(largest)} note="Highest payment" Icon={Sparkles}/></section><article className="vault-card mt-5 p-6"><h2 className="m-0 text-lg font-semibold">Spending trend · {period} days</h2><Trend period={period}/></article></>;
}

export function InteractiveGenie() {
  const { messages, sendMessage, status } = useGenieChat({ alias: 'default' });
  const [draft,setDraft]=useState('');
  const ask=(prompt:string)=>{ setDraft(''); void sendMessage(prompt); };
  const prompts=['How much did I spend this month?','What were my top categories last month?','Where did I spend the most in the last 30 days?','Compare this month with last month.'];
  return <><div className="mb-7"><p className="vault-kicker">Databricks AI/BI Genie</p><h1 className="m-0 text-3xl font-semibold sm:text-4xl">Ask anything about your spending</h1><p className="mt-2 text-sm vault-muted">Suggested questions submit directly to your Genie Agent.</p></div><div className="grid gap-5 xl:grid-cols-[.9fr_1.6fr]"><aside className="vault-card p-6"><div className="flex gap-2"><Sparkles size={18} className="text-[#b88a44]"/><b>Try asking</b></div><div className="mt-5 space-y-2">{prompts.map(prompt=><button key={prompt} onClick={()=>ask(prompt)} className="w-full rounded-xl border border-[#c1c8c2]/70 bg-transparent p-3 text-left text-sm dark:border-[#414844]">{prompt}</button>)}</div></aside><article className="vault-card flex min-h-[600px] flex-col p-5"><div className="flex-1 space-y-3 overflow-auto">{messages.length===0?<p className="mt-12 text-center text-sm vault-muted">Choose a suggested question or ask Genie anything about your confirmed expenses.</p>:messages.map(message=><div key={message.id} className="rounded-xl bg-[#f1f5ec] p-3 text-sm dark:bg-[#262b26]">{message.content}</div>)}</div><form className="mt-4 flex gap-2" onSubmit={event=>{event.preventDefault();if(draft.trim())ask(draft)}}><input className="vault-input" value={draft} onChange={event=>setDraft(event.target.value)} placeholder="Ask about your spending…"/><button className="vault-button" disabled={status !== 'idle'} aria-label="Send question"><Send size={17}/></button></form></article></div></>;
}
