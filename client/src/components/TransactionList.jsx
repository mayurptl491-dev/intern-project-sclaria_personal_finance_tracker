import { useState } from 'react';
import { formatDate, formatMoney } from '../utils/format';

const PAGE = 10;

export default function TransactionList({ transactions, onDelete, onExport }) {
  const [limit, setLimit] = useState(PAGE);

  return (
    <section className="card">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">Transactions ({transactions.length})</h2>
        <button className="btn-ghost" onClick={onExport} disabled={!transactions.length}>Export CSV</button>
      </div>
      {transactions.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500">No transactions found.</p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
          {transactions.slice(0, limit).map((t) => (
            <li key={t.id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{t.category}</p>
                <p className="truncate text-sm text-slate-500">
                  {formatDate(t.date)} · <span className="capitalize">{t.type}</span>{t.note && ` · ${t.note}`}
                </p>
              </div>
              <p className={`text-sm font-semibold tabular-nums ${t.type === 'income' ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                {t.type === 'income' ? '+' : '−'}{formatMoney(t.amount)}
              </p>
              <button className="cursor-pointer rounded p-2 text-slate-400 hover:text-red-600"
                aria-label={`Delete ${t.category} ${formatMoney(t.amount)}`} onClick={() => onDelete(t)}>
                🗑️
              </button>
            </li>
          ))}
        </ul>
      )}
      {transactions.length > limit && (
        <button className="btn-ghost mt-2 w-full" onClick={() => setLimit(limit + PAGE)}>Load more</button>
      )}
    </section>
  );
}
