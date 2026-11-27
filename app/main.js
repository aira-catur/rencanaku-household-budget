// RencanaKu app entry: owns the plan state, the hash router and every
// control's behaviour. State is kept in this browser (localStorage) so the
// plan survives a reload; nothing leaves the device and no network request
// is ever made.

import { CATEGORIES } from './data.js';
import { parseIDR } from './format.js';
import { defaultPlan } from './calc.js';
import { viewPlan, viewRules, viewSafety, viewData, viewSummary } from './views.js';

const STORE_KEY = 'rencanaku-plan-v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && saved.plan && saved.plan.amounts) return saved;
    }
  } catch (e) {
    /* storage unavailable (private mode): run with the example plan */
  }
  return { plan: defaultPlan(), safety: { months: 6, saved: 2000000, monthly: null } };
}

const state = loadState();

function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {
    /* ignore: the plan still works for this visit */
  }
}

const ROUTES = {
  '': () => viewPlan(state.plan),
  plan: () => viewPlan(state.plan),
  rules: () => viewRules(state.plan),
  safety: () => viewSafety(state.plan, state.safety),
  data: () => viewData(),
  summary: () => viewSummary(state.plan, state.safety),
};

function render() {
  const key = location.hash.replace(/^#\/?/, '').split('/')[0];
  const view = ROUTES[key] || ROUTES.plan;
  document.getElementById('view').innerHTML = view();
  document.querySelectorAll('nav.tabs a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === (key || 'plan'));
  });
  window.scrollTo(0, 0);
}

// Re-render everything except the control being typed in, so a money field
// never loses focus mid-edit: we re-render on change (blur/Enter), and use
// light updates for sliders.
function rerender() {
  persist();
  render();
}

document.getElementById('app').addEventListener('input', (ev) => {
  const el = ev.target;
  const action = el.dataset.action;
  if (!action) return;
  if (action === 'slider') {
    const pct = parseFloat(el.value) || 0;
    state.plan.amounts[el.dataset.id] = Math.round((state.plan.income * pct) / 100);
    persist();
    render();
    const again = document.querySelector(`input[data-action="slider"][data-id="${el.dataset.id}"]`);
    if (again) again.focus();
  }
});

document.getElementById('app').addEventListener('change', (ev) => {
  const el = ev.target;
  const action = el.dataset.action;
  if (!action) return;
  if (action === 'amount') state.plan.amounts[el.dataset.id] = parseIDR(el.value);
  else if (action === 'income') state.plan.income = Math.max(0, parseIDR(el.value));
  else if (action === 'wage' && el.value) state.plan.income = Number(el.value);
  else if (action === 'ef-saved') state.safety.saved = Math.max(0, parseIDR(el.value));
  else if (action === 'ef-monthly') state.safety.monthly = Math.max(0, parseIDR(el.value));
  else return;
  rerender();
});

document.getElementById('app').addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'people-minus') state.plan.people = Math.max(1, state.plan.people - 1);
  else if (action === 'people-plus') state.plan.people = Math.min(15, state.plan.people + 1);
  else if (action === 'ef-months') state.safety.months = Number(el.dataset.m);
  else if (action === 'preset-503020') {
    const split = { needs: 50, wants: 30, savings: 20 };
    for (const g of Object.keys(split)) {
      const cats = CATEGORIES.filter((c) => c.group === g);
      const weight = cats.reduce((s, c) => s + c.defaultPct, 0);
      for (const c of cats) {
        state.plan.amounts[c.id] = Math.round((state.plan.income * (split[g] / 100) * (c.defaultPct / weight)) / 1000) * 1000;
      }
    }
  } else if (action === 'preset-reset') {
    const fresh = defaultPlan();
    state.plan.amounts = fresh.amounts;
    state.plan.income = fresh.income;
  } else if (action === 'print') {
    window.print();
    return;
  } else return;
  rerender();
});

window.addEventListener('hashchange', render);
render();
