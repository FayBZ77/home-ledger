// HomeLedger router: one shell, hash routes, one view module per section.
// Views load on demand with import(), so the first load stays small.

import { resetSample } from './store.js';

const ROUTES = {
  dashboard: { file: './views-dashboard.js', title: 'Dashboard' },
  planner: { file: './views-planner.js', title: 'Budget planner' },
  expenses: { file: './views-expenses.js', title: 'Expenses' },
  goals: { file: './views-goals.js', title: 'Savings goals' },
  bills: { file: './views-bills.js', title: 'Bills & calendar' },
  reports: { file: './views-reports.js', title: 'Reports' },
};

const viewEl = document.getElementById('view');

function routeFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').split('/')[0];
  return ROUTES[raw] ? raw : 'dashboard';
}

async function render() {
  const route = routeFromHash();
  const entry = ROUTES[route];
  document.querySelectorAll('[data-nav]').forEach((link) => {
    if (link.dataset.nav === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  try {
    const mod = await import(entry.file);
    viewEl.innerHTML = mod.template();
    mod.mount(viewEl);
  } catch (err) {
    viewEl.innerHTML = '<div class="card"><h1>Something went wrong</h1>' +
      '<p>This section could not be loaded. Try reloading the page.</p></div>';
  }
  window.scrollTo(0, 0);
}

export { render };
export function rerender() { render(); }

document.getElementById('reset-demo').addEventListener('click', () => {
  resetSample();
  render();
});

window.addEventListener('hashchange', render);
render();
