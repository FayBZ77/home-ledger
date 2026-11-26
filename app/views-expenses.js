// Expense tracker: add and delete expenses, filter by category, and see the
// month's spending as a chart. Every figure comes from the same store the
// dashboard and planner read, so the numbers never disagree.

import { getState, spentByCategory, totalSpent, newId, save } from './store.js';
import { CATEGORY_COLORS } from './data.js';
import { money, pct, shortDate } from './format.js';
import { donutChart } from './charts.js';
import { rerender } from './main.js';

let filter = 'All';
let lastNotice = '';

export function template() {
  const state = getState();
  const byCat = spentByCategory();
  const spent = totalSpent();
  const slices = Object.keys(byCat)
    .filter((c) => byCat[c] > 0)
    .map((c) => ({ label: c, value: byCat[c], color: CATEGORY_COLORS[c] || '#8a8a7a' }))
    .sort((a, b) => b.value - a.value);

  const legend = slices.map((s) => {
    return '<li><span><span class="dot" style="background:' + s.color + '"></span>' + s.label + '</span>' +
      '<span class="amt">' + money(s.value) + ' · ' + pct(s.value, spent) + '%</span></li>';
  }).join('');

  const shown = [...state.expenses]
    .filter((e) => filter === 'All' || e.category === filter)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  const rows = shown.length ? shown.map((e) => {
    return '<tr><td>' + shortDate(e.date) + '</td><td>' + e.description + '</td><td>' + e.category +
      '</td><td class="num">' + money(e.amount) + '</td>' +
      '<td><button type="button" class="ghost" data-delete="' + e.id + '" aria-label="Delete ' + e.description + '">Delete</button></td></tr>';
  }).join('') : '<tr><td colspan="5" class="muted">No expenses in this category yet.</td></tr>';

  return '' +
    '<section class="page-head"><h1>Expenses — November 2026</h1>' +
    '<p>' + shown.length + ' expenses shown · ' + money(spent) + ' spent in total. Add what the household ' +
    'spends and the charts, the dashboard and the reports update with it.</p></section>' +
    '<section class="grid grid-2">' +
    '<div class="card"><h2>Where the money went</h2>' +
    '<div class="chart-wrap">' + donutChart(slices) + '<ul class="legend" style="flex:1;min-width:200px">' + legend + '</ul></div></div>' +
    '<div class="card"><h2>Add an expense</h2>' +
    '<form id="add-expense"><div class="form-row">' +
    '<div class="grow"><label for="ex-desc">Description</label><input id="ex-desc" required maxlength="80" placeholder="e.g. Weekly shop — GreenMart"></div>' +
    '<div><label for="ex-amount">Amount ($)</label><input id="ex-amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>' +
    '</div><div class="form-row" style="margin-top:10px">' +
    '<div><label for="ex-cat">Category</label><select id="ex-cat">' +
    state.budget.map((b) => '<option>' + b.category + '</option>').join('') + '</select></div>' +
    '<div><label for="ex-date">Date</label><input id="ex-date" type="date" value="2026-11-26" min="2026-11-01" max="2026-11-30" required></div>' +
    '<div><button type="submit">Add expense</button></div>' +
    '</div><p class="muted" id="ex-msg" style="margin:8px 0 0">' + lastNotice + '</p></form>' +
    '<h3 style="margin-top:18px">Biggest single expense</h3>' +
    '<p>' + (() => {
      const biggest = [...state.expenses].sort((a, b) => b.amount - a.amount)[0];
      return biggest ? '<strong>' + biggest.description + '</strong> — ' + money(biggest.amount) + ' on ' + shortDate(biggest.date) + '.' : 'None yet.';
    })() + '</p>' +
    '<h3>Average day</h3><p>' + money(spent / 25) + ' a day over the 25 days recorded so far.</p></div>' +
    '</section>' +
    '<section class="card" style="margin-top:16px"><h2>All expenses</h2>' +
    '<div class="form-row" style="margin-bottom:12px"><div style="max-width:260px"><label for="ex-filter">Filter by category</label>' +
    '<select id="ex-filter"><option>All</option>' +
    state.budget.map((b) => '<option' + (filter === b.category ? ' selected' : '') + '>' + b.category + '</option>').join('') +
    '</select></div></div>' +
    '<table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table></section>';
}

export function mount(root) {
  const state = getState();

  root.querySelector('#add-expense').addEventListener('submit', (event) => {
    event.preventDefault();
    const desc = root.querySelector('#ex-desc').value.trim();
    const amount = Number(root.querySelector('#ex-amount').value);
    const category = root.querySelector('#ex-cat').value;
    const date = root.querySelector('#ex-date').value;
    if (!desc || !(amount > 0) || !date) return;
    state.expenses.push({ id: newId('e'), date, description: desc, category, amount });
    save();
    lastNotice = 'Added ' + money(amount) + ' for ' + desc + '.';
    rerender();
  });

  root.querySelector('#ex-filter').addEventListener('change', (event) => {
    filter = event.target.value;
    rerender();
  });

  root.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.delete;
      const index = state.expenses.findIndex((e) => e.id === id);
      if (index >= 0) {
        const removed = state.expenses[index];
        state.expenses.splice(index, 1);
        save();
        lastNotice = 'Removed ' + money(removed.amount) + ' for ' + removed.description + '.';
        rerender();
      }
    });
  });
}
