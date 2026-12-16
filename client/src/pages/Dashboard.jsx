 import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import BudgetCard from '../components/BudgetCard';
import { CategoryPie, MonthlyBar } from '../components/Charts';
import Filters, { NO_FILTERS } from '../components/Filters';
import Spinner from '../components/Spinner';
import StatCard from '../components/StatCard';
import ThemeToggle from '../components/ThemeToggle';
import TransactionForm from '../components/TransactionForm';
import TransactionList from '../components/TransactionList';
import { today } from '../utils/format';
import { applyFilters, expenseByCategory, monthlyTrend, totals } from '../utils/stats';

const newestFirst = (a, b) => b.date.localeCompare(a.date);

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [status, setStatus] = useState('loading');

  const load = useCallback(() => {
    setStatus('loading');
    api
      .listTransactions()
      .then((data) => {
        setTransactions(data.transactions);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  useEffect(load, [load]);

  const filtered = useMemo(() => applyFilters(transactions, filters), [transactions, filters]);
  const summary = useMemo(() => totals(filtered), [filtered]);
  const byCategory = useMemo(() => expenseByCategory(filtered), [filtered]);
  const currentMonth = today().slice(0, 7);
  const trend = useMemo(
    () => monthlyTrend(filtered, filters.to ? filters.to.slice(0, 7) : currentMonth),
    [filtered, filters.to, currentMonth],
  );
  // The budget always means the whole current month, whatever the filters say.
  const spentThisMonth = totals(transactions.filter((t) => t.date.startsWith(currentMonth))).expense;

  async function addTransaction(form) {
    const { transaction } = await api.addTransaction(form);
    setTransactions((list) => [transaction, ...list].sort(newestFirst));
  }

  // Optimistic delete: update the screen first, put the row back if the server refuses.
  async function deleteTransaction(target) {
    if (!window.confirm(`Delete this ${target.category} transaction?`)) return;
    setTransactions((list) => list.filter((t) => t.id !== target.id));
    try {
      await api.deleteTransaction(target.id);
      toast.success('Transaction deleted');
    } catch (err) {
      setTransactions((list) => [...list, target].sort(newestFirst));
      toast.error(err.message);
    }
  }

  async function exportCsv() {
    try {
      const url = URL.createObjectURL(await api.exportCsv(filters));
      const link = Object.assign(document.createElement('a'), { href: url, download: 'transactions.csv' });
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="mx-auto max-w-6xl p-4 lg:p-6">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Hello, {user.name.split(' ')[0]} 👋</h1>
          <p className="text-sm text-slate-500">Here is where your money is going.</p>
        </div>
        <div className="flex gap-2">
          <ThemeToggle />
          <button className="btn-ghost" onClick={logout}>Log out</button>
        </div>
      </header>

      {status === 'loading' && <Spinner label="Loading transactions…" />}
      {status === 'error' && (
        <div className="card text-center">
          <p className="mb-3">Could not load your transactions.</p>
          <button className="btn-primary" onClick={load}>Try again</button>
        </div>
      )}
      {status === 'ready' && (
        <main className="space-y-4">
          <Filters filters={filters} onChange={setFilters} />
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Income" value={summary.income} tone="income" />
            <StatCard label="Expenses" value={summary.expense} tone="expense" />
            <StatCard label="Balance" value={summary.balance} />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="space-y-4">
              <TransactionForm onAdd={addTransaction} />
              <BudgetCard spent={spentThisMonth} />
            </div>
            <div className="min-w-0 space-y-4 lg:col-span-2">
              <div className="grid items-start gap-4 md:grid-cols-2">
                <CategoryPie data={byCategory} />
                <MonthlyBar data={trend} />
              </div>
              <TransactionList key={JSON.stringify(filters)} transactions={filtered} onDelete={deleteTransaction} onExport={exportCsv} />
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
