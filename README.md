# HomeLedger — Household Budget for the Marlow Family

An original, fully static household budget site: a dashboard with the month's
real figures, an editable budget planner, an expense tracker with charts, savings
goals, a bill calendar with reminders, and three-month reports. It runs in a
desktop or phone browser from its own files with no network request and no build
step — open `app/index.html` through any static file server.

[![Competition](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/FayBZ77/home-ledger/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/FayBZ77/home-ledger/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

An entry to make.fun's [best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457) bounty.

## What is inside

- `app/` — the site itself: `index.html`, one stylesheet, and small ES modules with
  one job each (sample household data in `data.js`, formatting in `format.js`,
  hand-built SVG charts in `charts.js`, the browser store in `store.js`, one view
  module per section). Views load on demand with `import()`, so the first load
  stays small.
- `main.ts` — the hand-in program (Node 22, standard library only): copies `app/`
  and `screenshots/` to the output directory and writes `dossier.json` with the
  vendored make.fun library in `vendor/makefun-frontend.ts`.
- `screenshots/` — real renders of the site in a browser, desktop and phone.

## The household

The Marlows — Maya (school nurse), Tom (warehouse supervisor), June (9) and
Leo (6) — on $6,850 a month take-home. November 2026 is the sample month:
$1,950 mortgage, weekly shops, school costs, and a $1,450 transfer to the
emergency fund. Every figure is editable in the site; all totals recompute live
and changes are saved in the browser only.

## Sections

- **Dashboard** — income, spent, saved and left, budget against actual per
  category, quick-add expense, recent expenses, goals and upcoming bills.
- **Budget planner** — edit every category plan and each pay packet; totals,
  leftover and the 50/30/20 guideline recompute live; one-click guideline apply.
- **Expenses** — add/delete expenses, filter by category, donut chart of where
  the money went, biggest expense and daily average.
- **Savings goals** — progress bars, add funds, change targets, retire a goal,
  start a new one.
- **Bills & calendar** — November 2026 calendar with bills on their days, tap a
  day to see its bills, tick bills paid, add a bill.
- **Reports** — three months side by side, plan against actual per category,
  plain-language insights, and a CSV download of every expense.
