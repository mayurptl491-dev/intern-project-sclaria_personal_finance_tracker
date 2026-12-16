const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });
const day = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const month = new Intl.DateTimeFormat('en-IN', { month: 'short', year: '2-digit', timeZone: 'UTC' });

export const formatMoney = (value) => money.format(value);
export const formatCompact = (value) => compact.format(value);
export const formatDate = (iso) => day.format(new Date(`${iso}T00:00:00Z`));
export const formatMonth = (key) => month.format(new Date(`${key}-01T00:00:00Z`));

// Today's date in the user's own time zone (toISOString() would give the UTC day).
export function today(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
