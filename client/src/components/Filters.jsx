import { CATEGORIES } from '../utils/categories';

export const NO_FILTERS = { type: '', category: '', from: '', to: '' };

export default function Filters({ filters, onChange }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  const categories = filters.type ? CATEGORIES[filters.type] : [...new Set([...CATEGORIES.expense, ...CATEGORIES.income])];

  return (
    <section aria-label="Filters" className="card grid grid-cols-2 items-end gap-3 md:grid-cols-5">
      <label className="label">
        Type
        <select className="input" value={filters.type} onChange={(e) => onChange({ ...filters, type: e.target.value, category: '' })}>
          <option value="">All</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </label>
      <label className="label">
        Category
        <select className="input" value={filters.category} onChange={set('category')}>
          <option value="">All</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="label">
        From
        <input className="input" type="date" value={filters.from} max={filters.to || undefined} onChange={set('from')} />
      </label>
      <label className="label">
        To
        <input className="input" type="date" value={filters.to} min={filters.from || undefined} onChange={set('to')} />
      </label>
      <button className="btn-ghost col-span-2 md:col-span-1" onClick={() => onChange(NO_FILTERS)}>Clear filters</button>
    </section>
  );
}
