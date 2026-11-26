// HomeLedger formatting helpers: money and dates, one place, used by every view.

export function money(amount) {
  const n = Number(amount) || 0;
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(amount) {
  const n = Number(amount) || 0;
  if (Math.abs(n) >= 1000) return '$' + (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return '$' + Math.round(n);
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function monthLabel(year, monthIndex) {
  return MONTHS[monthIndex] + ' ' + year;
}

export function shortDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return MONTHS[m - 1].slice(0, 3) + ' ' + d + ', ' + y;
}

export function ordinal(day) {
  if (day % 100 >= 11 && day % 100 <= 13) return day + 'th';
  if (day % 10 === 1) return day + 'st';
  if (day % 10 === 2) return day + 'nd';
  if (day % 10 === 3) return day + 'rd';
  return day + 'th';
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
