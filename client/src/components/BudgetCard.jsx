import { useState } from 'react';
import toast from 'react-hot-toast';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { formatMoney } from '../utils/format';

export default function BudgetCard({ spent }) {
  const { user, setUser } = useAuth();
  const budget = user.monthlyBudget;
  const [value, setValue] = useState(budget || '');
  const [busy, setBusy] = useState(false);
  const percent = budget ? Math.round((spent / budget) * 100) : 0;
  const over = budget > 0 && spent > budget;
  const near = !over && percent >= 80;

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const data = await api.setBudget(Number(value) || 0);
      setUser(data.user);
      toast.success(data.user.monthlyBudget ? 'Budget saved' : 'Budget cleared');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <h2 className="font-semibold">This month's budget</h2>
      {budget > 0 ? (
        <>
          <p className="mt-2 text-sm">{formatMoney(spent)} of {formatMoney(budget)} spent ({percent}%)</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
            role="progressbar" aria-label="Budget used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(percent, 100)}>
            <div className={`h-full ${over ? 'bg-red-600' : near ? 'bg-amber-500' : 'bg-emerald-600'}`} style={{ width: `${Math.min(percent, 100)}%` }} />
          </div>
          <p className={`mt-2 text-sm font-medium ${over ? 'text-red-600 dark:text-red-400' : ''}`}>
            {over ? `⚠️ Over budget by ${formatMoney(spent - budget)}` : `${near ? '⚠️ Almost there: ' : ''}${formatMoney(budget - spent)} left`}
          </p>
        </>
      ) : (
        <p className="mt-2 text-sm text-slate-500">Set a monthly limit to track your spending against it.</p>
      )}
      <form onSubmit={save} className="mt-3 flex items-end gap-2">
        <label className="label flex-1">
          Monthly limit (₹)
          <input className="input" type="number" min="0" step="0.01" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} />
        </label>
        <button className="btn-ghost" disabled={busy}>Save</button>
      </form>
    </section>
  );
}
