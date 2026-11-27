// Route renderers for RencanaKu. Each returns an HTML string for one hash
// route; main.js owns the state and binds every control through delegated
// events (data-action attributes), so what a control says is what it does.

import {
  CATEGORIES, GROUP_LABELS, GROUP_COLORS, CATEGORY_COLORS, WAGES_2025,
  WAGE_FLOORS_2025, WAGE_SOURCE, POVERTY_2025, POVERTY_SOURCE,
  SPENDING_2024, SPENDING_SOURCE, SINKING_FUNDS,
} from './data.js';
import { formatIDR, formatShort, formatPct } from './format.js';
import {
  groupTotals, planTotal, shareOf, ruleComparison, monthlyEssentials,
  emergencyTarget, monthsToTarget, healthChecks,
} from './calc.js';
import { donutSVG, compareBarsSVG, progressSVG } from './charts.js';

function sourceLine(text) {
  return `<p class="source">Source: ${text}</p>`;
}

function groupLegend(plan) {
  const t = groupTotals(plan);
  return ['needs', 'wants', 'savings']
    .map(
      (g) =>
        `<div class="legend-row"><span class="dot" style="background:${GROUP_COLORS[g]}"></span>` +
        `<span>${GROUP_LABELS[g]}</span><strong>${formatIDR(t[g])}</strong>` +
        `<span class="muted">${formatPct(shareOf(t[g], plan.income))}</span></div>`,
    )
    .join('');
}

export function viewPlan(plan) {
  const total = planTotal(plan);
  const left = plan.income - total;
  const segments = CATEGORIES.map((c, i) => ({
    value: plan.amounts[c.id] || 0,
    color: CATEGORY_COLORS[i],
    label: c.name,
  }));
  const wageOptions = WAGES_2025.map(
    (w) => `<option value="${w.wage}">${w.region} — ${formatShort(w.wage)}/mo</option>`,
  ).join('');
  let rows = '';
  for (const g of ['needs', 'wants', 'savings']) {
    rows += `<h3 class="group-head" style="color:${GROUP_COLORS[g]}">${GROUP_LABELS[g]}</h3>`;
    CATEGORIES.forEach((c, i) => {
      if (c.group !== g) return;
      const amt = plan.amounts[c.id] || 0;
      const pct = shareOf(amt, plan.income);
      rows +=
        `<div class="cat-row">` +
        `<span class="dot" style="background:${CATEGORY_COLORS[i]}"></span>` +
        `<span class="cat-name">${c.name}</span>` +
        `<input type="range" min="0" max="45" step="0.5" value="${pct.toFixed(1)}" data-action="slider" data-id="${c.id}" aria-label="${c.name} percent">` +
        `<input type="text" inputmode="numeric" class="money" value="${formatIDR(amt)}" data-action="amount" data-id="${c.id}" aria-label="${c.name} rupiah">` +
        `<span class="cat-pct">${formatPct(pct)}</span></div>`;
    });
  }
  return `
  <section class="card hero">
    <div class="hero-fields">
      <label>Monthly take-home income
        <input type="text" inputmode="numeric" class="money big" value="${formatIDR(plan.income)}" data-action="income">
      </label>
      <label>Start from a 2025 minimum wage
        <select data-action="wage"><option value="">Choose a region…</option>${wageOptions}</select>
      </label>
      <label>People in the household
        <span class="stepper"><button data-action="people-minus" aria-label="Fewer people">−</button>
        <strong>${plan.people}</strong>
        <button data-action="people-plus" aria-label="More people">+</button></span>
      </label>
      <div class="preset-box">
        <span>Presets:</span>
        <button data-action="preset-503020">50/30/20 split</button>
        <button data-action="preset-reset">Example plan</button>
      </div>
    </div>
    ${sourceLine(WAGE_SOURCE)}
  </section>
  <section class="grid-2">
    <div class="card centre">
      ${donutSVG(segments, 220, formatShort(total), 'planned / month')}
      <div class="legend">${groupLegend(plan)}</div>
      <p class="${left < 0 ? 'warn' : 'ok-line'}">${left < 0
        ? `Over budget by ${formatIDR(-left)} — trim a category or raise income.`
        : `${formatIDR(left)} unallocated — give it a job in Savings.`}</p>
    </div>
    <div class="card">
      <h2>Monthly allocations</h2>
      <p class="muted">Drag a slider or type an amount. Everything on this site recalculates instantly and is saved in this browser.</p>
      ${rows}
    </div>
  </section>`;
}

export function viewRules(plan) {
  const rows = ruleComparison(plan).map((r) => ({
    label: GROUP_LABELS[r.group],
    color: GROUP_COLORS[r.group],
    yours: r.yours,
    benchmark: r.rule,
    yoursText: 'You ' + formatPct(r.yours),
    benchText: 'Rule ' + formatPct(r.rule),
  }));
  const foodShare = shareOf(plan.amounts.food || 0, plan.income);
  const essPerCapita = monthlyEssentials(plan) / Math.max(1, plan.people);
  return `
  <section class="card">
    <h2>Your plan vs the 50/30/20 rule</h2>
    <p>The 50/30/20 rule of thumb splits take-home pay into 50% needs, 30% wants and 20% savings.
    It is a starting compass, not a law — in Indonesia food alone takes about half of the average
    household's spending, so a needs share above 50% is normal at minimum-wage incomes.</p>
    ${compareBarsSVG(rows)}
    <p class="muted">Green, amber and blue bars are your plan; grey bars are the rule.</p>
  </section>
  <section class="grid-2">
    <div class="card">
      <h2>Reality check: food</h2>
      <p>Your food &amp; groceries share: <strong>${formatPct(foodShare)}</strong> of income.</p>
      <p>The average Indonesian spends <strong>${formatPct(SPENDING_2024.foodShare)}</strong> of all
      spending on food — ${formatIDR(SPENDING_2024.food)} of ${formatIDR(SPENDING_2024.perCapita)}
      per person per month.</p>
      ${sourceLine(SPENDING_SOURCE)}
    </div>
    <div class="card">
      <h2>Reality check: the poverty line</h2>
      <p>Your essentials come to <strong>${formatIDR(essPerCapita)}</strong> per person per month.</p>
      <p>BPS counts a person as poor below <strong>${formatIDR(POVERTY_2025.linePerCapita)}</strong>
      per month (${POVERTY_2025.poorPercent}% of Indonesians, ${POVERTY_2025.poorPeople} people, were
      below it in March 2025). Food is ${POVERTY_2025.foodShareOfLine}% of that line.</p>
      ${sourceLine(POVERTY_SOURCE)}
    </div>
  </section>`;
}

export function viewSafety(plan, safety) {
  const essentials = monthlyEssentials(plan);
  const target = emergencyTarget(plan, safety.months);
  const monthly = safety.monthly != null ? safety.monthly : plan.amounts.emergency || 0;
  const months = monthsToTarget(target, safety.saved, monthly);
  const pct = target > 0 ? (safety.saved / target) * 100 : 100;
  const sinkingRows = SINKING_FUNDS.map(
    (s) =>
      `<tr><td>${s.name}</td><td class="num">${formatIDR(s.yearly)}</td>` +
      `<td class="num">${formatIDR(Math.round(s.yearly / 12))}</td></tr>`,
  ).join('');
  const sinkingMonthly = SINKING_FUNDS.reduce((s, x) => s + x.yearly / 12, 0);
  return `
  <section class="card">
    <h2>Emergency fund</h2>
    <p>Your essentials — the spending that cannot pause — are <strong>${formatIDR(essentials)}</strong>
    a month (needs without debt payments). A fund of ${safety.months} months of essentials is
    <strong>${formatIDR(target)}</strong>.</p>
    <div class="btn-row" role="group" aria-label="Coverage months">
      ${[3, 6, 9].map((m) => `<button data-action="ef-months" data-m="${m}" class="${m === safety.months ? 'active' : ''}">${m} months</button>`).join('')}
    </div>
    <p class="muted">Rule of thumb: 3 months for a stable dual income, 6 for a single income, 9 for irregular or freelance income.</p>
    ${progressSVG(pct, '#1d7a4f')}
    <div class="hero-fields">
      <label>Already saved
        <input type="text" inputmode="numeric" class="money" value="${formatIDR(safety.saved)}" data-action="ef-saved">
      </label>
      <label>Saved per month
        <input type="text" inputmode="numeric" class="money" value="${formatIDR(monthly)}" data-action="ef-monthly">
      </label>
      <div class="verdict"><strong>${months === 0
        ? 'Fully funded. Move extra savings to your goals.'
        : months === Infinity
          ? 'Set a monthly amount above zero to see a finish date.'
          : `Fully funded in about ${months} month${months === 1 ? '' : 's'} at this pace.`}</strong></div>
    </div>
  </section>
  <section class="card">
    <h2>Sinking funds: no more surprise bills</h2>
    <p>Yearly costs feel smaller spread monthly. Setting aside
    <strong>${formatIDR(Math.round(sinkingMonthly))}</strong> a month covers all four:</p>
    <table><thead><tr><th>Yearly cost</th><th class="num">Per year</th><th class="num">Set aside / month</th></tr></thead>
    <tbody>${sinkingRows}</tbody></table>
    <p class="muted">Example amounts — adjust them in your own plan notes; the method matters more than the figures.</p>
  </section>`;
}

export function viewData() {
  const wageRows = [...WAGES_2025, ...WAGE_FLOORS_2025]
    .map((w) => `<tr><td>${w.region}</td><td class="num">${formatIDR(w.wage)}</td></tr>`)
    .join('');
  return `
  <section class="card">
    <h2>2025 minimum wages — income benchmarks</h2>
    <p>Use these to sanity-check an income figure, or pick one in the Planner to start a plan from it.</p>
    <table><thead><tr><th>Region</th><th class="num">Rupiah / month</th></tr></thead>
    <tbody>${wageRows}</tbody></table>
    ${sourceLine(WAGE_SOURCE)}
  </section>
  <section class="grid-2">
    <div class="card">
      <h2>The BPS poverty line, March 2025</h2>
      <ul class="facts">
        <li>Line: <strong>${formatIDR(POVERTY_2025.linePerCapita)}</strong> per person per month</li>
        <li>Food share of the line: <strong>${POVERTY_2025.foodShareOfLine}%</strong></li>
        <li>People below it: <strong>${POVERTY_2025.poorPeople}</strong> (${POVERTY_2025.poorPercent}%)</li>
        <li>Same line for an average poor household of ${POVERTY_2025.householdSize} people: <strong>${formatIDR(POVERTY_2025.householdLine)}</strong> per month</li>
      </ul>
      ${sourceLine(POVERTY_SOURCE)}
    </div>
    <div class="card">
      <h2>What the average Indonesian spends, 2024</h2>
      <ul class="facts">
        <li>Total: <strong>${formatIDR(SPENDING_2024.perCapita)}</strong> per person per month</li>
        <li>Food: <strong>${formatIDR(SPENDING_2024.food)}</strong> (${formatPct(SPENDING_2024.foodShare)})</li>
        <li>Non-food: <strong>${formatIDR(SPENDING_2024.nonFood)}</strong> (${formatPct(SPENDING_2024.nonFoodShare)})</li>
      </ul>
      ${sourceLine(SPENDING_SOURCE)}
    </div>
  </section>`;
}

export function viewSummary(plan, safety) {
  const t = groupTotals(plan);
  const total = planTotal(plan);
  const left = plan.income - total;
  const checks = healthChecks(plan)
    .map(
      (c) =>
        `<li class="${c.ok ? 'pass' : 'fail'}"><span>${c.ok ? '✓' : '!'}</span><div><strong>${c.label}</strong><br><span class="muted">${c.detail}</span></div></li>`,
    )
    .join('');
  const groupRows = ['needs', 'wants', 'savings']
    .map(
      (g) =>
        `<tr><td><span class="dot" style="background:${GROUP_COLORS[g]}"></span> ${GROUP_LABELS[g]}</td>` +
        `<td class="num">${formatIDR(t[g])}</td><td class="num">${formatPct(shareOf(t[g], plan.income))}</td></tr>`,
    )
    .join('');
  const target = emergencyTarget(plan, safety.months);
  return `
  <section class="card">
    <h2>This month's plan — ${plan.people} people, ${formatIDR(plan.income)} in</h2>
    <table><thead><tr><th>Group</th><th class="num">Amount</th><th class="num">Share</th></tr></thead>
    <tbody>${groupRows}
    <tr class="total"><td>Total planned</td><td class="num">${formatIDR(total)}</td><td class="num">${formatPct(shareOf(total, plan.income))}</td></tr>
    <tr><td>Unallocated</td><td class="num">${formatIDR(left)}</td><td class="num">${formatPct(shareOf(left, plan.income))}</td></tr>
    </tbody></table>
    <p>Emergency fund target (${safety.months} months of essentials): <strong>${formatIDR(target)}</strong>,
    of which <strong>${formatIDR(safety.saved)}</strong> is saved.</p>
    <button data-action="print">Print this summary</button>
  </section>
  <section class="card">
    <h2>Health checks</h2>
    <ul class="checks">${checks}</ul>
    <p class="muted">Checks use the BPS poverty line (March 2025) and the 50/30/20 rule of thumb — guidance, not financial advice.</p>
  </section>`;
}
