import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CATEGORY_COLORS } from '../utils/categories';
import { formatCompact, formatMoney, formatMonth } from '../utils/format';

const tooltipProps = {
  contentStyle: { background: 'var(--surface)', border: '1px solid var(--grid)', borderRadius: 8 },
  itemStyle: { color: 'var(--ink)' },
  labelStyle: { color: 'var(--ink)' },
  formatter: (value) => formatMoney(value),
};

export function CategoryPie({ data }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  return (
    <section className="card">
      <h2 className="font-semibold">Expenses by category</h2>
      {data.length === 0 ? (
        <p className="py-16 text-center text-sm text-slate-500">No expenses to show.</p>
      ) : (
        <>
          <div className="h-52">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={data} dataKey="value" nameKey="name" outerRadius="90%" stroke="var(--surface)" strokeWidth={2} isAnimationActive={false}>
                  {data.map((d) => <Cell key={d.name} fill={CATEGORY_COLORS[d.name]} />)}
                </Pie>
                <Tooltip {...tooltipProps} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-3 space-y-1 text-sm">
            {data.map((d) => (
              <li key={d.name} className="flex items-center gap-2">
                <span className="size-3 shrink-0 rounded-sm" style={{ background: CATEGORY_COLORS[d.name] }} />
                <span className="flex-1 truncate">{d.name}</span>
                <span className="tabular-nums">{formatMoney(d.value)}</span>
                <span className="w-10 text-right text-slate-500 tabular-nums">{Math.round((d.value / total) * 100)}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export function MonthlyBar({ data }) {
  return (
    <section className="card">
      <h2 className="font-semibold">Monthly trend (6 months)</h2>
      <div className="mt-3 h-72">
        <ResponsiveContainer>
          <BarChart data={data} barGap={2} margin={{ left: -8, right: 4 }}>
            <CartesianGrid vertical={false} stroke="var(--grid)" />
            <XAxis dataKey="month" tickFormatter={(key) => formatMonth(key).split(' ')[0]} interval={0} tick={{ fill: 'var(--axis)', fontSize: 12 }} tickLine={false} stroke="var(--grid)" />
            <YAxis tickFormatter={formatCompact} tick={{ fill: 'var(--axis)', fontSize: 12 }} tickLine={false} axisLine={false} />
            <Tooltip {...tooltipProps} labelFormatter={formatMonth} cursor={{ fill: 'var(--grid)', opacity: 0.5 }} />
            <Legend itemSorter={null} formatter={(value) => <span style={{ color: 'var(--ink)' }}>{value}</span>} />
            <Bar dataKey="income" name="Income" fill="var(--c1)" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
            <Bar dataKey="expense" name="Expense" fill="var(--c2)" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
