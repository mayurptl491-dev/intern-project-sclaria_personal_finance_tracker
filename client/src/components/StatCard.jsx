import { formatMoney } from '../utils/format';

const tones = {
  income: 'text-emerald-700 dark:text-emerald-400',
  expense: 'text-red-600 dark:text-red-400',
  neutral: '',
};

export default function StatCard({ label, value, tone = 'neutral' }) {
  return (
    <div className="card">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold break-words ${tones[tone]}`}>{formatMoney(value)}</p>
    </div>
  );
}
