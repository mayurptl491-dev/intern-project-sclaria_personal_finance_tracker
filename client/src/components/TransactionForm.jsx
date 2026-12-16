import { useState } from 'react';
import toast from 'react-hot-toast';
import { CATEGORIES } from '../utils/categories';
import { today } from '../utils/format';

const empty = () => ({ type: 'expense', category: 'Food', amount: '', date: today(), note: '' });

export default function TransactionForm({ onAdd }) {
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await onAdd({ ...form, amount: Number(form.amount) });
      setForm({ ...empty(), type: form.type, category: form.category, date: form.date });
      toast.success('Transaction added');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-3">
      <h2 className="font-semibold">Add transaction</h2>
      <div className="grid grid-cols-2 gap-2">
        {['expense', 'income'].map((type) => (
          <button type="button" key={type} aria-pressed={form.type === type}
            className={`capitalize ${form.type === type ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setForm({ ...form, type, category: CATEGORIES[type][0] })}>
            {type}
          </button>
        ))}
      </div>
      <label className="label">
        Amount (₹)
        <input className="input" type="number" required min="0.01" max="1000000000" step="0.01" inputMode="decimal" value={form.amount} onChange={set('amount')} />
      </label>
      <label className="label">
        Category
        <select className="input" value={form.category} onChange={set('category')}>
          {CATEGORIES[form.type].map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="label">
        Date
        <input className="input" type="date" required value={form.date} onChange={set('date')} />
      </label>
      <label className="label">
        Note (optional)
        <input className="input" maxLength={200} value={form.note} onChange={set('note')} />
      </label>
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Saving…' : 'Add'}</button>
    </form>
  );
}
