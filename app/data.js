// HomeLedger sample data: the Marlow household, November 2026.
// Two earners (Maya, a school nurse, and Tom, a warehouse supervisor), two kids.
// Every figure is a sample the household can edit; the app recomputes all totals
// from these rows, so the dashboard, planner and reports always agree.

export const SAMPLE_MONTH = { year: 2026, month: 10, label: 'November 2026' }; // month is 0-based

export const CATEGORY_COLORS = {
  Housing: '#1d4a3a',
  Groceries: '#2f7d4f',
  Utilities: '#7ba05b',
  Transport: '#e8a33d',
  'Dining out': '#c25e4b',
  Entertainment: '#8a6fb8',
  Health: '#4a90a4',
  'Kids & school': '#d97b9b',
  Clothing: '#a0855b',
  Savings: '#143527',
  Miscellaneous: '#8a8a7a',
};

export const SAMPLE_DATA = {
  household: 'The Marlow Household',
  members: 'Maya & Tom Marlow, with June (9) and Leo (6)',
  incomeSources: [
    { name: "Maya — school nurse", amount: 3850 },
    { name: "Tom — warehouse supervisor", amount: 3000 },
  ],
  // Planned monthly budget per category. Must add up to total income.
  budget: [
    { category: 'Housing', planned: 1950 },
    { category: 'Groceries', planned: 720 },
    { category: 'Utilities', planned: 310 },
    { category: 'Transport', planned: 480 },
    { category: 'Dining out', planned: 260 },
    { category: 'Entertainment', planned: 180 },
    { category: 'Health', planned: 240 },
    { category: 'Kids & school', planned: 350 },
    { category: 'Clothing', planned: 120 },
    { category: 'Savings', planned: 1450 },
    { category: 'Miscellaneous', planned: 140 },
    { category: 'Buffer', planned: 650 },
  ],
  expenses: [
    { id: 'e01', date: '2026-11-01', description: 'Mortgage payment', category: 'Housing', amount: 1950 },
    { id: 'e02', date: '2026-11-02', description: 'Weekly shop — GreenMart', category: 'Groceries', amount: 148.2 },
    { id: 'e03', date: '2026-11-03', description: 'Petrol — Shell North', category: 'Transport', amount: 52.4 },
    { id: 'e04', date: '2026-11-04', description: 'School lunches (June & Leo)', category: 'Kids & school', amount: 46 },
    { id: 'e05', date: '2026-11-05', description: 'Electric bill — City Power', category: 'Utilities', amount: 142 },
    { id: 'e06', date: '2026-11-06', description: 'Pizza night — family treat', category: 'Dining out', amount: 38.5 },
    { id: 'e07', date: '2026-11-07', description: 'Weekly shop — GreenMart', category: 'Groceries', amount: 164.75 },
    { id: 'e08', date: '2026-11-08', description: 'Pharmacy — Leo inhaler refill', category: 'Health', amount: 28.9 },
    { id: 'e09', date: '2026-11-09', description: 'Cinema — Saturday matinee', category: 'Entertainment', amount: 42 },
    { id: 'e10', date: '2026-11-10', description: 'Bus passes — Tom (monthly)', category: 'Transport', amount: 85 },
    { id: 'e11', date: '2026-11-11', description: 'Weekly shop — GreenMart', category: 'Groceries', amount: 131.6 },
    { id: 'e12', date: '2026-11-12', description: 'Internet — NorthNet', category: 'Utilities', amount: 79 },
    { id: 'e13', date: '2026-11-13', description: 'June — new school shoes', category: 'Clothing', amount: 54.99 },
    { id: 'e14', date: '2026-11-14', description: 'Takeaway — Thai Orchid', category: 'Dining out', amount: 46.2 },
    { id: 'e15', date: '2026-11-15', description: 'Water bill — City Water', category: 'Utilities', amount: 64 },
    { id: 'e16', date: '2026-11-16', description: 'Weekly shop — GreenMart', category: 'Groceries', amount: 152.3 },
    { id: 'e17', date: '2026-11-17', description: 'Car insurance — monthly', category: 'Transport', amount: 186 },
    { id: 'e18', date: '2026-11-18', description: 'Dentist check-up — Maya', category: 'Health', amount: 65 },
    { id: 'e19', date: '2026-11-19', description: 'Board game — family night', category: 'Entertainment', amount: 24.5 },
    { id: 'e20', date: '2026-11-20', description: 'School trip contribution — June', category: 'Kids & school', amount: 35 },
    { id: 'e21', date: '2026-11-21', description: 'Weekly shop — GreenMart', category: 'Groceries', amount: 139.85 },
    { id: 'e22', date: '2026-11-22', description: 'Petrol — Shell North', category: 'Transport', amount: 48.9 },
    { id: 'e23', date: '2026-11-23', description: 'Phone plan — Tom', category: 'Utilities', amount: 55 },
    { id: 'e24', date: '2026-11-24', description: 'Streaming — family plan', category: 'Entertainment', amount: 17.99 },
    { id: 'e25', date: '2026-11-25', description: 'Transfer to emergency fund', category: 'Savings', amount: 1450 },
  ],
  goals: [
    { id: 'g1', name: 'Emergency fund', target: 10000, saved: 6450, note: 'Six months of essentials' },
    { id: 'g2', name: 'Family summer trip', target: 2400, saved: 1150, note: 'Beach cabin, July 2027' },
    { id: 'g3', name: 'Replace the family car', target: 8000, saved: 2300, note: 'Used estate, 2028' },
    { id: 'g4', name: 'Kids’ college fund', target: 15000, saved: 4800, note: '$100 a month each' },
  ],
  bills: [
    { id: 'b1', name: 'Mortgage', amount: 1950, day: 1, paid: true, note: 'Direct debit' },
    { id: 'b2', name: 'Electric — City Power', amount: 142, day: 5, paid: true, note: 'Usage-based' },
    { id: 'b3', name: 'Internet — NorthNet', amount: 79, day: 12, paid: true, note: 'Fibre 300' },
    { id: 'b4', name: 'Water — City Water', amount: 64, day: 15, paid: true, note: 'Quarterly meter' },
    { id: 'b5', name: 'Car insurance', amount: 186, day: 17, paid: true, note: 'Annual policy, monthly' },
    { id: 'b6', name: 'Phone plan — Tom', amount: 110, day: 21, paid: false, note: 'Two lines' },
    { id: 'b7', name: 'Streaming — family plan', amount: 18, day: 24, paid: false, note: 'Renews monthly' },
    { id: 'b8', name: 'Gym — Maya & Tom', amount: 45, day: 27, paid: false, note: 'Off-peak membership' },
  ],
  // Past months, for the reports view: income, spending and saving actually recorded.
  history: [
    { label: 'September 2026', income: 6850, spent: 5120, saved: 1450 },
    { label: 'October 2026', income: 6850, spent: 5385, saved: 1450 },
    { label: 'November 2026', income: 6850, spent: 0, saved: 1450 }, // spent is computed live
  ],
};

// Deep copy so the app never mutates the shipped sample.
export function freshSample() {
  return JSON.parse(JSON.stringify(SAMPLE_DATA));
}
