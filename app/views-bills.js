// Bills & calendar: the month's bills on a real calendar, mark them paid,
// and add a bill. Paid bills are struck through on the calendar and in the list.

import { getState, newId, save, month } from './store.js';
import { money, monthLabel, ordinal } from './format.js';
import { rerender } from './main.js';

let selectedDay = 26;

export function template() {
  const state = getState();
  const { year, month: monthIndex } = month();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const firstWeekday = new Date(year, monthIndex, 1).getDay(); // 0 = Sunday
  const today = 26; // the household checks the calendar on the 26th
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + Number(b.amount || 0), 0);
  const paidTotal = state.bills.filter((b) => b.paid).reduce((s, b) => s + Number(b.amount || 0), 0);

  const billsOn = (day) => state.bills.filter((b) => b.day === day);

  let cells = '';
  ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach((d) => { cells += '<div class="cal-head">' + d + '</div>'; });
  for (let i = 0; i < firstWeekday; i++) cells += '<div class="cal-day other" aria-hidden="true"></div>';
  for (let day = 1; day <= daysInMonth; day++) {
    const dayBills = billsOn(day);
    const dots = dayBills.map((b) => '<span class="bill-dot' + (b.paid ? ' paid' : '') + '">' +
      (b.paid ? '✓ ' : '• ') + b.name + '</span>').join('');
    cells += '<button type="button" class="cal-day' + (day === today ? ' today' : '') +
      (day === selectedDay ? ' selected' : '') + '" data-day="' + day + '" aria-label="' +
      monthLabel(year, monthIndex) + ' ' + day + (dayBills.length ? ', ' + dayBills.length + ' bill(s)' : '') + '">' +
      '<span class="day-num">' + day + '</span>' + dots + '</button>';
  }

  const selectedBills = billsOn(selectedDay);
  const selectedList = selectedBills.length ? selectedBills.map((b) => {
    return '<li><span><strong>' + b.name + '</strong><br><small>' + b.note + '</small></span>' +
      '<span>' + money(b.amount) + ' <span class="pill ' + (b.paid ? 'paid' : 'due') + '">' + (b.paid ? 'Paid' : 'Due') + '</span></span></li>';
  }).join('') : '<li>No bills fall on this day.</li>';

  const rows = [...state.bills].sort((a, b) => a.day - b.day).map((b) => {
    return '<li><span><input type="checkbox" id="bill-' + b.id + '" data-bill="' + b.id + '"' +
      (b.paid ? ' checked' : '') + ' aria-label="Mark ' + b.name + ' paid"> ' +
      '<label for="bill-' + b.id + '" style="display:inline;font-weight:600">' + b.name + '</label>' +
      '<br><small>Due ' + monthLabel(year, monthIndex).split(' ')[0] + ' ' + b.day + ' · ' + b.note + '</small></span>' +
      '<span>' + money(b.amount) + ' <span class="pill ' + (b.paid ? 'paid' : 'due') + '">' + (b.paid ? 'Paid' : 'Due') + '</span></span></li>';
  }).join('');

  return '' +
    '<section class="page-head"><h1>Bills &amp; calendar</h1>' +
    '<p>' + money(paidTotal) + ' already paid this month · ' + money(unpaidTotal) + ' still to pay across ' +
    unpaid.length + ' bills. Tick a bill when the money leaves the account — the calendar and the totals update together.</p></section>' +
    '<section class="grid grid-2">' +
    '<div class="card"><h2>' + monthLabel(year, monthIndex) + '</h2>' +
    '<div class="calendar">' + cells + '</div>' +
    '<p class="muted" style="margin-top:10px">Tap a day to see its bills. Today is the 26th.</p></div>' +
    '<div class="card"><h2>Bills on the ' + ordinal(selectedDay) + '</h2><ul class="clean">' + selectedList + '</ul>' +
    '<h3 style="margin-top:18px">Add a bill</h3>' +
    '<form id="add-bill"><div class="form-row">' +
    '<div class="grow"><label for="ab-name">Bill name</label><input id="ab-name" required maxlength="60" placeholder="e.g. Water — City Water"></div>' +
    '<div><label for="ab-amount">Amount ($)</label><input id="ab-amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>' +
    '<div><label for="ab-day">Day of month</label><input id="ab-day" type="number" min="1" max="30" value="1" required></div>' +
    '</div><div class="form-row" style="margin-top:10px">' +
    '<div class="grow"><label for="ab-note">Note</label><input id="ab-note" maxlength="80" placeholder="e.g. Direct debit"></div>' +
    '<div><button type="submit">Add bill</button></div></div>' +
    '<p class="muted" id="ab-msg" style="margin:8px 0 0"></p></form></div>' +
    '</section>' +
    '<section class="card" style="margin-top:16px"><h2>All bills this month</h2><ul class="clean">' + rows + '</ul></section>';
}

export function mount(root) {
  const state = getState();

  root.querySelectorAll('[data-day]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedDay = Number(button.dataset.day);
      rerender();
    });
  });

  root.querySelectorAll('[data-bill]').forEach((box) => {
    box.addEventListener('change', () => {
      const bill = state.bills.find((b) => b.id === box.dataset.bill);
      if (bill) {
        bill.paid = box.checked;
        save();
        rerender();
      }
    });
  });

  root.querySelector('#add-bill').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = root.querySelector('#ab-name').value.trim();
    const amount = Number(root.querySelector('#ab-amount').value);
    const day = Math.min(30, Math.max(1, Number(root.querySelector('#ab-day').value) || 1));
    const note = root.querySelector('#ab-note').value.trim() || 'Monthly bill';
    if (!name || !(amount > 0)) return;
    state.bills.push({ id: newId('b'), name, amount, day, paid: false, note });
    save();
    selectedDay = day;
    rerender();
  });
}
