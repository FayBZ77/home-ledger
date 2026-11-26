// Budget planner: edit every category's monthly plan and the household income,
// and watch the totals, the leftover and the 50/30/20 guideline recompute live.

import { getState, totalIncome, totalPlanned, spentByCategory, save } from './store.js';
import { money, pct } from './format.js';
import { rerender } from './main.js';

function guideline(income) {
  return { needs: Math.round(income * 0.5), wants: Math.round(income * 0.3), savings: Math.round(income * 0.2) };
}

export function template() {
  const state = getState();
  const income = totalIncome();
  const planned = totalPlanned();
  const byCat = spentByCategory();
  const leftover = income - planned;
  const guide = guideline(income);

  const rows = state.budget.map((b, i) => {
    const spent = byCat[b.category] || 0;
    const remaining = b.planned - spent;
    return '<div class="bar-row' + (remaining < 0 ? ' over' : '') + '">' +
      '<span class="cat-name"><label for="plan-' + i + '" style="margin:0">' + b.category + '</label></span>' +
      '<span class="mini-track"><span class="mini-fill' + (remaining < 0 ? ' over' : pct(spent, b.planned) >= 85 ? ' near' : '') +
      '" style="display:block;width:' + Math.min(100, pct(spent, b.planned)) + '%"></span></span>' +
      '<span class="num"><input id="plan-' + i + '" type="number" min="0" step="10" value="' + b.planned +
      '" data-plan-index="' + i + '" aria-label="Planned amount for ' + b.category + '" style="width:92px;text-align:right;padding:5px 8px"></span>' +
      '<span class="num remaining">' + money(spent) + ' spent · ' + money(remaining) + ' left</span></div>';
  }).join('');

  const incomeRows = state.incomeSources.map((s, i) => {
    return '<div class="form-row" style="margin-bottom:8px"><div class="grow"><label for="inc-name-' + i + '">Source</label>' +
      '<input id="inc-name-' + i + '" value="' + s.name + '" data-income-name="' + i + '" maxlength="60"></div>' +
      '<div><label for="inc-amt-' + i + '">Monthly pay ($)</label>' +
      '<input id="inc-amt-' + i + '" type="number" min="0" step="10" value="' + s.amount + '" data-income-amount="' + i + '"></div></div>';
  }).join('');

  return '' +
    '<section class="page-head"><h1>Plan November 2026</h1>' +
    '<p>Every dollar gets a job before the month begins. Change any figure — the totals, ' +
    'the leftover and the guideline comparison update straight away.</p></section>' +
    '<section class="grid grid-3" aria-label="Plan summary">' +
    '<div class="card stat"><div class="label">Monthly income</div><div class="value">' + money(income) + '</div>' +
    '<div class="sub">Edit the pay packets below</div></div>' +
    '<div class="card stat"><div class="label">Planned spending</div><div class="value">' + money(planned) + '</div>' +
    '<div class="sub">' + pct(planned, income) + '% of income assigned</div></div>' +
    '<div class="card stat' + (leftover < 0 ? ' warn' : ' good') + '"><div class="label">' + (leftover < 0 ? 'Over by' : 'Left unassigned') + '</div>' +
    '<div class="value">' + money(Math.abs(leftover)) + '</div>' +
    '<div class="sub">' + (leftover < 0 ? 'Trim a category to balance the plan.' : 'Every dollar is assigned when this is $0.') + '</div></div>' +
    '</section>' +
    (leftover < 0 ? '<p class="notice bad" style="margin-top:16px"><strong>The plan is over income by ' + money(-leftover) +
      '.</strong> Lower a category or raise income below to balance it.</p>' : '') +
    '<section class="card" style="margin-top:16px"><h2>Categories</h2>' + rows +
    '<div class="form-row" style="margin-top:16px">' +
    '<button type="button" class="secondary" id="apply-guide">Apply the 50/30/20 rule</button>' +
    '<button type="button" class="secondary" id="reset-plan">Reset to the sample plan</button>' +
    '</div><p class="muted" id="plan-msg" style="margin:10px 0 0"></p></section>' +
    '<section class="grid grid-2" style="margin-top:16px">' +
    '<div class="card"><h2>Income</h2>' + incomeRows +
    '<div class="form-row"><button type="button" id="add-income">Add a pay packet</button></div>' +
    '<p class="muted">Tip: a pay rise or a side job goes here first — then assign it a category above.</p></div>' +
    '<div class="card"><h2>The 50/30/20 guideline</h2>' +
    '<p>For a household on ' + money(income) + ' a month, the old rule of thumb suggests:</p>' +
    '<ul class="clean">' +
    '<li><span><strong>Needs</strong> — housing, groceries, utilities, transport, health</span><span>' + money(guide.needs) + '</span></li>' +
    '<li><span><strong>Wants</strong> — dining out, entertainment, clothing, misc</span><span>' + money(guide.wants) + '</span></li>' +
    '<li><span><strong>Savings</strong> — emergency fund, goals, extra debt payments</span><span>' + money(guide.savings) + '</span></li>' +
    '</ul><p class="muted">The Marlows put ' + money(1450) + ' a month to savings — above the guideline — ' +
    'because the emergency fund comes first.</p></div>' +
    '</section>';
}

export function mount(root) {
  const state = getState();

  root.querySelectorAll('[data-plan-index]').forEach((input) => {
    input.addEventListener('change', () => {
      const i = Number(input.dataset.planIndex);
      const value = Math.max(0, Math.round(Number(input.value) || 0));
      state.budget[i].planned = value;
      save();
      rerender();
    });
    // Enter applies the new figure at once, instead of waiting for a blur.
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') input.blur();
    });
  });

  root.querySelectorAll('[data-income-amount]').forEach((input) => {
    input.addEventListener('change', () => {
      const i = Number(input.dataset.incomeAmount);
      state.incomeSources[i].amount = Math.max(0, Math.round(Number(input.value) || 0));
      save();
      rerender();
    });
  });
  root.querySelectorAll('[data-income-name]').forEach((input) => {
    input.addEventListener('change', () => {
      const i = Number(input.dataset.incomeName);
      state.incomeSources[i].name = input.value.trim() || 'Pay packet ' + (i + 1);
      save();
    });
  });

  root.querySelector('#add-income').addEventListener('click', () => {
    state.incomeSources.push({ name: 'Extra income', amount: 0 });
    save();
    rerender();
  });

  root.querySelector('#apply-guide').addEventListener('click', () => {
    const income = totalIncome();
    const needs = ['Housing', 'Groceries', 'Utilities', 'Transport', 'Health'];
    const wants = ['Dining out', 'Entertainment', 'Clothing', 'Miscellaneous'];
    const current = {};
    state.budget.forEach((b) => { current[b.category] = b.planned; });
    const sumOf = (list) => list.reduce((s, c) => s + (current[c] || 0), 0);
    const scale = (list, target) => {
      const total = sumOf(list);
      if (total <= 0) return;
      list.forEach((c) => {
        const row = state.budget.find((b) => b.category === c);
        if (row) row.planned = Math.round((current[c] / total) * target);
      });
    };
    scale(needs, Math.round(income * 0.5));
    scale(wants, Math.round(income * 0.3));
    const savingsRow = state.budget.find((b) => b.category === 'Savings');
    if (savingsRow) savingsRow.planned = Math.round(income * 0.2);
    save();
    rerender();
  });

  root.querySelector('#reset-plan').addEventListener('click', async () => {
    const { freshSample } = await import('./data.js');
    const fresh = freshSample();
    state.budget = fresh.budget;
    state.incomeSources = fresh.incomeSources;
    save();
    rerender();
  });
}
