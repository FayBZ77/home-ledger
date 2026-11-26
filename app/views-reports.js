// Reports: three months side by side, every category against its plan,
// what the numbers mean, and a CSV download of every expense.

import { getState, totalIncome, totalPlanned, totalSpent, spentByCategory } from './store.js';
import { money, pct } from './format.js';
import { barChart } from './charts.js';

export function template() {
  const state = getState();
  const income = totalIncome();
  const planned = totalPlanned();
  const spent = totalSpent();
  const byCat = spentByCategory();
  const saved = byCat.Savings || 0;

  const history = state.history.map((h) => {
    return h.label.startsWith('November') ? { ...h, spent } : h;
  });
  const bars = history.map((h, i) => ({
    label: h.label.split(' ')[0].slice(0, 3),
    value: h.spent,
    color: i === history.length - 1 ? '#e8a33d' : '#1d4a3a',
  }));

  const rows = state.budget.map((b) => {
    const s = byCat[b.category] || 0;
    const diff = b.planned - s;
    return '<tr' + (diff < 0 ? ' class="over"' : '') + '><td>' + b.category + '</td>' +
      '<td class="num">' + money(b.planned) + '</td><td class="num">' + money(s) + '</td>' +
      '<td class="num">' + money(diff) + '</td><td class="num">' + pct(s, b.planned) + '%</td></tr>';
  }).join('');

  const topCat = Object.keys(byCat).filter((c) => c !== 'Savings' && c !== 'Housing')
    .sort((a, b) => byCat[b] - byCat[a])[0];
  const overCats = state.budget.filter((b) => (byCat[b.category] || 0) > b.planned && b.category !== 'Savings');
  const savingsRate = pct(saved, income);
  const lastMonth = history[1];

  const insights = [
    '<strong>' + topCat + ' is the biggest flexible spend</strong> at ' + money(byCat[topCat]) +
    ' — the weekly shop is where small changes add up fastest.',
    overCats.length
      ? '<strong>Over plan:</strong> ' + overCats.map((b) => b.category + ' (' + money((byCat[b.category] || 0) - b.planned) + ' over)').join(', ') +
        '. Move money from a category with room, or raise the plan next month.'
      : '<strong>Nothing is over plan.</strong> Every category is inside its budget with five days left.',
    '<strong>Savings rate ' + savingsRate + '%.</strong> ' + money(saved) + ' of ' + money(income) +
    ' went to the emergency fund — above the 20% guideline.',
    '<strong>Versus October:</strong> spending is ' + money(spent - lastMonth.spent) + ' ' +
    (spent >= lastMonth.spent ? 'higher' : 'lower') + ' than October’s ' + money(lastMonth.spent) +
    ', with the same income.',
  ].map((text) => '<li>' + text + '</li>').join('');

  return '' +
    '<section class="page-head"><h1>Reports — September to November 2026</h1>' +
    '<p>Three months of the household’s money, side by side. November’s figures are live: ' +
    'add an expense anywhere and this page changes with it.</p></section>' +
    '<section class="grid grid-2">' +
    '<div class="card"><h2>Spending by month</h2>' + barChart(bars) +
    '<p class="muted">September ' + money(history[0].spent) + ' · October ' + money(history[1].spent) +
    ' · November ' + money(history[2].spent) + ' so far.</p></div>' +
    '<div class="card"><h2>November in numbers</h2>' +
    '<ul class="clean">' +
    '<li><span>Income</span><span>' + money(income) + '</span></li>' +
    '<li><span>Planned</span><span>' + money(planned) + '</span></li>' +
    '<li><span>Spent so far</span><span>' + money(spent) + '</span></li>' +
    '<li><span>Saved</span><span>' + money(saved) + ' (' + savingsRate + '%)</span></li>' +
    '<li><span>Left to spend</span><span>' + money(income - spent) + '</span></li>' +
    '</ul><p style="margin-top:12px"><button type="button" id="export-csv">Download expenses as CSV</button></p>' +
    '<p class="muted" id="csv-msg"></p></div>' +
    '</section>' +
    '<section class="card" style="margin-top:16px"><h2>November: plan against actual</h2>' +
    '<table><thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Spent</th>' +
    '<th class="num">Left</th><th class="num">Used</th></tr></thead><tbody>' + rows + '</tbody></table></section>' +
    '<section class="card" style="margin-top:16px"><h2>What the numbers say</h2><ul>' + insights + '</ul></section>';
}

export function mount(root) {
  root.querySelector('#export-csv').addEventListener('click', () => {
    const state = getState();
    const lines = ['date,description,category,amount'];
    [...state.expenses]
      .sort((a, b) => (a.date < b.date ? -1 : 1))
      .forEach((e) => {
        const desc = '"' + String(e.description).replace(/"/g, '""') + '"';
        lines.push([e.date, desc, e.category, Number(e.amount).toFixed(2)].join(','));
      });
    const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'homeledger-expenses-november-2026.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    root.querySelector('#csv-msg').textContent = 'Downloaded ' + state.expenses.length + ' expenses as a CSV file.';
  });
}
