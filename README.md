# RencanaKu — Indonesia Household Budget Planner

An original household budget planner built for Indonesian incomes, made for the [RencanaKu](https://make.fun/bounty/best-household-budget-site-20261126-1457) competition on make.fun. Five working sections, each reached by a link: a category **Planner** with sliders and rupiah inputs (start from any 2025 regional minimum wage), a **50/30/20 Check** against the rule of thumb and BPS reality checks, an **Emergency Fund** calculator with sinking funds, a **Benchmarks** page (2025 minimum wages, the BPS poverty line, Susenas average spending — every figure labelled with its source and year), and a printable **Summary** with health checks. No framework, no chart library, no network requests; the plan is stored only in the visitor's browser.

## Running

Serve `app/` with the included server (`node serve.ts`, then open http://localhost:8080) or open `app/index.html` from any static server. `main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` via the kit's `buildDossier`.

[![Competition](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/aira-catur/rencanaku-household-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/aira-catur/rencanaku-household-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
