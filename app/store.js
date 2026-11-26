// HomeLedger store: the household's data, saved in this browser only.
// State lives in memory and is written to localStorage after every change;
// when storage is unavailable the site still works for the session.

import { freshSample, SAMPLE_MONTH } from './data.js';

const KEY = 'homeledger-v1';
let state = null;
let storageOk = true;

function load() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.budget) && Array.isArray(parsed.expenses)) return parsed;
    }
  } catch (err) {
    storageOk = false;
  }
  return freshSample();
}

export function getState() {
  if (!state) state = load();
  return state;
}

export function save() {
  if (!state) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch (err) {
    storageOk = false;
  }
}

export function storageAvailable() {
  return storageOk;
}

export function resetSample() {
  state = freshSample();
  save();
  return state;
}

export function totalIncome() {
  return getState().incomeSources.reduce((sum, s) => sum + Number(s.amount || 0), 0);
}

export function totalPlanned() {
  return getState().budget.reduce((sum, b) => sum + Number(b.planned || 0), 0);
}

export function spentByCategory() {
  const map = {};
  for (const row of getState().budget) map[row.category] = 0;
  for (const exp of getState().expenses) {
    if (map[exp.category] === undefined) map[exp.category] = 0;
    map[exp.category] += Number(exp.amount || 0);
  }
  return map;
}

export function totalSpent() {
  return getState().expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
}

export function totalSavedGoals() {
  return getState().goals.reduce((sum, g) => sum + Number(g.saved || 0), 0);
}

export function upcomingBills() {
  return getState().bills.filter((b) => !b.paid).sort((a, b) => a.day - b.day);
}

export function month() {
  return SAMPLE_MONTH;
}

let nextId = 1000;
export function newId(prefix) {
  nextId += 1;
  return prefix + String(nextId) + Date.now().toString(36);
}
