// RencanaKu reference data: every statistic shown by the site lives in this
// file and nowhere else, each with its source and year printed beside it in
// the app. Planner defaults (category shares, coverage months) are rules of
// thumb for planning, labelled as such in the Guide view — they are not
// statistics and are never presented as official figures.

export const WAGE_SOURCE =
  '2025 minimum wages, provincial governor decrees (Kemnaker compilation), set Dec 2024';
export const POVERTY_SOURCE =
  'BPS (Statistics Indonesia), Susenas March 2025, released 25 July 2025';
export const SPENDING_SOURCE =
  'BPS (Statistics Indonesia), Susenas 2024 — Indikator Kesejahteraan Rakyat 2024';

// Monthly minimum wage (UMK, or UMP where a province sets one figure) for a
// spread of Indonesian regions, rupiah per month, 2025.
export const WAGES_2025 = [
  { region: 'Kota Bekasi', wage: 5690752 },
  { region: 'Kab. Karawang', wage: 5599593 },
  { region: 'Kab. Bekasi', wage: 5558515 },
  { region: 'DKI Jakarta (provincial wage)', wage: 5396761 },
  { region: 'Kota Depok', wage: 5195721 },
  { region: 'Kota Cilegon', wage: 5128084 },
  { region: 'Kota Bogor', wage: 5126897 },
  { region: 'Kota Tangerang', wage: 5069708 },
  { region: 'Kota Batam', wage: 4989600 },
  { region: 'Kota Tangerang Selatan', wage: 4974392 },
  { region: 'Kota Surabaya', wage: 4961753 },
  { region: 'Kab. Tangerang', wage: 4901117 },
  { region: 'Kab. Bogor', wage: 4877211 },
  { region: 'Kota Bandung', wage: 4482914 },
  { region: 'Kota Semarang', wage: 3454827 },
  { region: 'Kota Yogyakarta', wage: 2655042 },
];

// Provincial wage floors (UMP 2025) for the regions above whose city wage is
// not listed, rupiah per month.
export const WAGE_FLOORS_2025 = [
  { region: 'Banten (provincial floor)', wage: 2905119 },
  { region: 'DI Yogyakarta (provincial floor)', wage: 2264081 },
  { region: 'West Java (provincial floor)', wage: 2191232 },
  { region: 'Central Java (provincial floor)', wage: 2169349 },
];

// BPS poverty line and headcount, March 2025. The line is the monthly
// per-capita spending below which a person is counted poor; food makes up
// 74.58% of it. The household figure is BPS's own equivalent for an average
// poor household of 4.72 people.
export const POVERTY_2025 = {
  linePerCapita: 609160,
  foodShareOfLine: 74.58,
  poorPercent: 8.47,
  poorPeople: '23.85 million',
  householdLine: 2875235,
  householdSize: 4.72,
};

// Average monthly spending per person, Susenas 2024: food is half of all
// spending for the average Indonesian — the single most useful reality
// check for a household food budget.
export const SPENDING_2024 = {
  perCapita: 1500556,
  food: 751789,
  foodShare: 50.1,
  nonFood: 748767,
  nonFoodShare: 49.9,
};

// The 50/30/20 rule of thumb: needs / wants / saving & debt-free future.
export const RULE_503020 = { needs: 50, wants: 30, savings: 20 };

// Budget categories. group is needs | wants | savings, the mapping the
// 50/30/20 comparison uses. defaultPct is a starting share of take-home pay
// for the example plan — a planner default, not a statistic.
export const CATEGORIES = [
  { id: 'housing', name: 'Housing (rent / mortgage)', group: 'needs', defaultPct: 22 },
  { id: 'food', name: 'Food & groceries', group: 'needs', defaultPct: 24 },
  { id: 'transport', name: 'Transport & fuel', group: 'needs', defaultPct: 8 },
  { id: 'utilities', name: 'Utilities, phone & internet', group: 'needs', defaultPct: 6 },
  { id: 'education', name: 'Education & school costs', group: 'needs', defaultPct: 5 },
  { id: 'health', name: 'Health & insurance (BPJS)', group: 'needs', defaultPct: 3 },
  { id: 'debt', name: 'Debt payments', group: 'needs', defaultPct: 4 },
  { id: 'dining', name: 'Dining out & coffee', group: 'wants', defaultPct: 4 },
  { id: 'fun', name: 'Entertainment & streaming', group: 'wants', defaultPct: 3 },
  { id: 'shopping', name: 'Shopping & personal care', group: 'wants', defaultPct: 4 },
  { id: 'hobbies', name: 'Hobbies & subscriptions', group: 'wants', defaultPct: 2 },
  { id: 'emergency', name: 'Emergency fund', group: 'savings', defaultPct: 7 },
  { id: 'goals', name: 'Goals & investing', group: 'savings', defaultPct: 5 },
  { id: 'giving', name: 'Giving (zakat / sedekah / family)', group: 'savings', defaultPct: 3 },
];

export const GROUP_LABELS = { needs: 'Needs', wants: 'Wants', savings: 'Savings & future' };
export const GROUP_COLORS = { needs: '#1d7a4f', wants: '#d9930d', savings: '#2563eb' };
export const CATEGORY_COLORS = [
  '#1d7a4f', '#4caf7d', '#8bc34a', '#c0ca33', '#d9930d', '#e07b39', '#c75146',
  '#8e5ea2', '#4f86c6', '#2563eb', '#38b2ac', '#718096', '#b7791f', '#2c7a7b',
];

// Yearly costs a household can spread monthly instead of being surprised by
// them (sinking funds). Amounts are editable examples, not statistics.
export const SINKING_FUNDS = [
  { id: 'school', name: 'School enrolment & supplies (July)', yearly: 3000000 },
  { id: 'lebaran', name: 'Idul Fitri: travel, gifts & THR season', yearly: 4000000 },
  { id: 'vehicle', name: 'Vehicle tax & servicing (STNK)', yearly: 1500000 },
  { id: 'insurance', name: 'Annual insurance premiums', yearly: 1200000 },
];
