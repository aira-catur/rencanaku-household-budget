// Budget mathematics for RencanaKu. Pure functions over the plan state:
// { income, people, amounts: {categoryId: rupiahPerMonth} }.

import { CATEGORIES, POVERTY_2025, RULE_503020 } from './data.js';

export function groupTotals(plan) {
  const totals = { needs: 0, wants: 0, savings: 0 };
  for (const c of CATEGORIES) totals[c.group] += Number(plan.amounts[c.id]) || 0;
  return totals;
}

export function planTotal(plan) {
  const t = groupTotals(plan);
  return t.needs + t.wants + t.savings;
}

export function shareOf(part, whole) {
  return whole > 0 ? (part / whole) * 100 : 0;
}

// Side-by-side shares: the plan, the 50/30/20 rule, per group.
export function ruleComparison(plan) {
  const t = groupTotals(plan);
  return ['needs', 'wants', 'savings'].map((g) => ({
    group: g,
    yours: shareOf(t[g], plan.income),
    rule: RULE_503020[g],
  }));
}

// The essentials a household cannot pause — needs minus debt payments is
// the honest base for an emergency fund (debts are renegotiated or settled;
// food, housing and transport are not optional).
export function monthlyEssentials(plan) {
  const t = groupTotals(plan);
  const debt = Number(plan.amounts.debt) || 0;
  return Math.max(0, t.needs - debt);
}

export function emergencyTarget(plan, months) {
  return monthlyEssentials(plan) * months;
}

// Months until the fund is full at a steady monthly contribution.
export function monthsToTarget(target, saved, monthly) {
  const gap = target - saved;
  if (gap <= 0) return 0;
  if (monthly <= 0) return Infinity;
  return Math.ceil(gap / monthly);
}

// Reality checks for the Summary view. Each returns { ok, text } with the
// figures filled in by the caller-facing helpers below.
export function healthChecks(plan) {
  const t = groupTotals(plan);
  const total = planTotal(plan);
  const checks = [];
  const savingsRate = shareOf(t.savings, plan.income);
  checks.push({
    ok: savingsRate >= 10,
    label: 'Saving at least 10% of income',
    detail: `You save ${savingsRate.toFixed(1)}% — the 50/30/20 rule aims for 20%.`,
  });
  const housingShare = shareOf(Number(plan.amounts.housing) || 0, plan.income);
  checks.push({
    ok: housingShare <= 30,
    label: 'Housing at or under 30% of income',
    detail: `Housing takes ${housingShare.toFixed(1)}% of take-home pay.`,
  });
  const foodPerPerson = (Number(plan.amounts.food) || 0) / Math.max(1, plan.people);
  const foodFloor = (POVERTY_2025.linePerCapita * POVERTY_2025.foodShareOfLine) / 100;
  checks.push({
    ok: foodPerPerson >= foodFloor,
    label: 'Food budget covers the BPS food poverty line',
    detail:
      `Food per person: ${Math.round(foodPerPerson).toLocaleString('id-ID')} vs the food part of the BPS line ` +
      `${Math.round(foodFloor).toLocaleString('id-ID')} per person (BPS, March 2025).`,
    foodPerPerson,
    foodFloor,
  });
  checks.push({
    ok: total <= plan.income,
    label: 'Plan fits inside income',
    detail:
      total <= plan.income
        ? 'Every rupiah of income has a job, and nothing is overspent.'
        : 'The plan spends more than the household earns.',
  });
  return checks;
}

export function defaultPlan() {
  const income = 5396761; // DKI Jakarta provincial wage 2025 — a starting example.
  const amounts = {};
  for (const c of CATEGORIES) amounts[c.id] = Math.round((income * c.defaultPct) / 100 / 1000) * 1000;
  // Rounding each category to a whole thousand can drift the total a few
  // rupiah past the income; settle the difference on Food so the example
  // plan opens exactly balanced, never "over budget".
  const drift = CATEGORIES.reduce((s, c) => s + amounts[c.id], 0) - income;
  if (drift !== 0) amounts.food -= drift;
  return { income, people: 4, amounts };
}
