// Dashboard: the month at a glance — income, spending, saving, what is left,
// budget against actual per category, the next bills and the savings goals.

import { getState, totalIncome, totalPlanned, totalSpent, spentByCategory, upcomingBills, newId, save, month } from './store.js';
import { rerender } from './main.js';
import { CATEGORY_COLORS } from './data.js';
import { money, pct, shortDate } from './format.js';

export function template() {
  const state = getState();
  const income = totalIncome();
  const planned = totalPlanned();
  const spent = totalSpent();
  const left = income - spent;
  const savedThisMonth = spentByCategory().Savings || 0;
  const byCat = spentByCategory();
  const upcoming = upcomingBills();
  const recent = [...state.expenses].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const over = state.budget.filter((b) => (byCat[b.category] || 0) > b.planned && b.category !== 'Savings');

  const bars = state.budget.map((b) => {
    const s = byCat[b.category] || 0;
    const p = pct(s, b.planned);
    const cls = s > b.planned ? 'over' : p >= 85 ? 'near' : '';
    return '<div class="bar-row' + (s > b.planned ? ' over' : '') + '">' +
      '<span class="cat-name"><span class="dot" style="background:' + (CATEGORY_COLORS[b.category] || '#8a8a7a') + '"></span>' +
      b.category + '</span>' +
      '<span class="mini-track"><span class="mini-fill ' + cls + '" style="display:block;width:' + Math.min(100, p) + '%"></span></span>' +
      '<span class="num">' + money(s) + '</span>' +
      '<span class="num remaining">' + money(b.planned - s) + ' left</span></div>';
  }).join('');

  const goalCards = state.goals.map((g) => {
    const p = pct(g.saved, g.target);
    return '<li><span><strong>' + g.name + '</strong><br><small>' + money(g.saved) + ' of ' +
      money(g.target) + ' · ' + p + '%</small></span><span class="pill">' + p + '%</span></li>';
  }).join('');

  const billRows = upcoming.length ? upcoming.slice(0, 4).map((b) => {
    return '<li><span><strong>' + b.name + '</strong><br><small>Due ' + month().label.split(' ')[0] + ' ' + b.day + '</small></span>' +
      '<span><span class="pill due">Due</span> ' + money(b.amount) + '</span></li>';
  }).join('') : '<li>All bills for this month are paid. Nice work.</li>';

  const recentRows = recent.map((e) => {
    return '<li><span><strong>' + e.description + '</strong><br><small>' + shortDate(e.date) + ' · ' + e.category + '</small></span>' +
      '<span>' + money(e.amount) + '</span></li>';
  }).join('');

  return '' +
    '<section class="page-head"><h1>November, on track</h1>' +
    '<p>' + state.household + ' · ' + state.members + '. This is the month so far: what came in, ' +
    'what went out, and what is left before December.</p>' +
    (over.length ? '<p class="notice bad"><strong>Over budget:</strong> ' + over.map((b) => b.category).join(', ') +
      ' — see the planner to move money between categories.</p>' : '') +
    '</section>' +
    '<section class="grid grid-4" aria-label="Month summary">' +
    '<div class="card stat"><div class="label">Income in</div><div class="value">' + money(income) + '</div><div class="sub">Two pay packets</div></div>' +
    '<div class="card stat"><div class="label">Spent so far</div><div class="value">' + money(spent) + '</div><div class="sub">of ' + money(planned) + ' planned</div></div>' +
    '<div class="card stat good"><div class="label">Saved this month</div><div class="value">' + money(savedThisMonth) + '</div><div class="sub">Emergency fund transfer</div></div>' +
    '<div class="card stat' + (left < 0 ? ' warn' : '') + '"><div class="label">Left to spend</div><div class="value">' + money(left) + '</div><div class="sub">' + pct(left, income) + '% of income unspent</div></div>' +
    '</section>' +
    '<section class="grid grid-2" style="margin-top:16px">' +
    '<div class="card"><h2>Budget vs actual</h2>' + bars +
    '<p style="margin-top:12px"><a href="#/planner">Adjust the plan →</a></p></div>' +
    '<div class="card"><h2>Quick add an expense</h2>' +
    '<form id="quick-add"><div class="form-row">' +
    '<div class="grow"><label for="qa-desc">What was it?</label><input id="qa-desc" required maxlength="80" placeholder="e.g. Weekly shop"></div>' +
    '<div><label for="qa-amount">Amount ($)</label><input id="qa-amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>' +
    '</div><div class="form-row" style="margin-top:10px">' +
    '<div><label for="qa-cat">Category</label><select id="qa-cat">' +
    state.budget.map((b) => '<option>' + b.category + '</option>').join('') + '</select></div>' +
    '<div><label for="qa-date">Date</label><input id="qa-date" type="date" value="2026-11-26" min="2026-11-01" max="2026-11-30" required></div>' +
    '<div><button type="submit">Add expense</button></div>' +
    '</div><p class="muted" id="qa-msg" style="margin:8px 0 0"></p></form>' +
    '<h3 style="margin-top:18px">Recent expenses</h3><ul class="clean">' + recentRows + '</ul>' +
    '<p><a href="#/expenses">See all expenses →</a></p></div>' +
    '</section>' +
    '<section class="grid grid-2" style="margin-top:16px">' +
    '<div class="card"><h2>Savings goals</h2><ul class="clean">' + goalCards + '</ul>' +
    '<p><a href="#/goals">Manage goals →</a></p></div>' +
    '<div class="card"><h2>Bills coming up</h2><ul class="clean">' + billRows + '</ul>' +
    '<p><a href="#/bills">Bill calendar →</a></p></div>' +
    '</section>';
}

export function mount(root) {
  const form = root.querySelector('#quick-add');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const state = getState();
    const desc = root.querySelector('#qa-desc').value.trim();
    const amount = Number(root.querySelector('#qa-amount').value);
    const category = root.querySelector('#qa-cat').value;
    const date = root.querySelector('#qa-date').value;
    if (!desc || !(amount > 0) || !date) return;
    state.expenses.push({ id: newId('e'), date, description: desc, category, amount });
    save();
    root.querySelector('#qa-msg').textContent = 'Added ' + money(amount) + ' for ' + desc + '. The totals above updated.';
    form.reset();
    root.querySelector('#qa-date').value = '2026-11-26';
    // Re-render the page so every total and bar reflects the new expense.
    rerender();
  });
}
