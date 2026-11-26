// Savings goals: every goal the household is working toward, its progress,
// adding money to it, and starting or retiring a goal.

import { getState, totalSavedGoals, newId, save } from './store.js';
import { money, pct } from './format.js';
import { rerender } from './main.js';

export function template() {
  const state = getState();
  const totalSaved = totalSavedGoals();
  const totalTarget = state.goals.reduce((sum, g) => sum + Number(g.target || 0), 0);

  const cards = state.goals.map((g) => {
    const p = pct(g.saved, g.target);
    const remaining = Math.max(0, g.target - g.saved);
    const done = g.saved >= g.target;
    return '<article class="card"><h2>' + g.name + '</h2>' +
      '<p class="muted">' + g.note + '</p>' +
      '<div class="progress-track" role="progressbar" aria-valuenow="' + Math.min(100, p) + '" aria-valuemin="0" aria-valuemax="100" aria-label="Progress on ' + g.name + '">' +
      '<div class="progress-fill ' + (done ? 'green' : p >= 75 ? 'amber' : '') + '" style="width:' + Math.min(100, p) + '%"></div></div>' +
      '<p style="margin-top:10px"><strong>' + money(g.saved) + '</strong> of ' + money(g.target) +
      ' · ' + p + '% · ' + (done ? 'Goal reached!' : money(remaining) + ' to go') + '</p>' +
      '<form class="inline-form" data-add-funds="' + g.id + '">' +
      '<label for="add-' + g.id + '" class="muted">Add funds ($)</label>' +
      '<input id="add-' + g.id + '" type="number" min="1" step="1" placeholder="100" required>' +
      '<button type="submit" class="small">Add to goal</button></form>' +
      '<form class="inline-form" data-edit-target="' + g.id + '">' +
      '<label for="target-' + g.id + '" class="muted">New target ($)</label>' +
      '<input id="target-' + g.id + '" type="number" min="1" step="50" value="' + g.target + '" required>' +
      '<button type="submit" class="small secondary">Update target</button></form>' +
      '<p style="margin-top:10px"><button type="button" class="ghost" data-remove-goal="' + g.id + '">Retire this goal</button></p>' +
      '</article>';
  }).join('');

  return '' +
    '<section class="page-head"><h1>Savings goals</h1>' +
    '<p>' + money(totalSaved) + ' saved across ' + state.goals.length + ' goals, toward ' + money(totalTarget) +
    ' in total. Small, regular transfers beat rare big ones — the Marlows move money on payday, before spending starts.</p></section>' +
    '<section class="grid grid-2">' + cards + '</section>' +
    '<section class="card" style="margin-top:16px"><h2>Start a new goal</h2>' +
    '<form id="new-goal"><div class="form-row">' +
    '<div class="grow"><label for="ng-name">Goal name</label><input id="ng-name" required maxlength="60" placeholder="e.g. Christmas fund"></div>' +
    '<div><label for="ng-target">Target ($)</label><input id="ng-target" type="number" min="1" step="50" required placeholder="1000"></div>' +
    '<div><label for="ng-saved">Already saved ($)</label><input id="ng-saved" type="number" min="0" step="10" value="0" required></div>' +
    '<div><label for="ng-note">Why it matters</label><input id="ng-note" maxlength="80" placeholder="e.g. No credit-card Christmas"></div>' +
    '<div><button type="submit">Add goal</button></div>' +
    '</div><p class="muted" id="ng-msg" style="margin:8px 0 0"></p></form></section>';
}

export function mount(root) {
  const state = getState();

  root.querySelectorAll('[data-add-funds]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const goal = state.goals.find((g) => g.id === form.dataset.addFunds);
      const amount = Number(form.querySelector('input').value);
      if (!goal || !(amount > 0)) return;
      goal.saved = Math.round((Number(goal.saved) + amount) * 100) / 100;
      save();
      rerender();
    });
  });

  root.querySelectorAll('[data-edit-target]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const goal = state.goals.find((g) => g.id === form.dataset.editTarget);
      const target = Number(form.querySelector('input').value);
      if (!goal || !(target > 0)) return;
      goal.target = Math.round(target);
      save();
      rerender();
    });
  });

  root.querySelectorAll('[data-remove-goal]').forEach((button) => {
    button.addEventListener('click', () => {
      const index = state.goals.findIndex((g) => g.id === button.dataset.removeGoal);
      if (index >= 0) {
        state.goals.splice(index, 1);
        save();
        rerender();
      }
    });
  });

  root.querySelector('#new-goal').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = root.querySelector('#ng-name').value.trim();
    const target = Number(root.querySelector('#ng-target').value);
    const saved = Number(root.querySelector('#ng-saved').value) || 0;
    const note = root.querySelector('#ng-note').value.trim() || 'A new household goal';
    if (!name || !(target > 0)) return;
    state.goals.push({ id: newId('g'), name, target: Math.round(target), saved: Math.round(saved), note });
    save();
    rerender();
  });
}
