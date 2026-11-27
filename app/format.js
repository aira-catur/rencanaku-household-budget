// Rupiah formatting and input parsing. Indonesian convention: dots group
// thousands, amounts are whole rupiah (no cents in household planning).

export function formatIDR(n) {
  const v = Math.round(Number(n) || 0);
  const sign = v < 0 ? '−' : '';
  const digits = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return sign + 'Rp' + digits;
}

export function formatShort(n) {
  const v = Number(n) || 0;
  if (Math.abs(v) >= 1e9) return 'Rp' + trimNum(v / 1e9) + ' bn';
  if (Math.abs(v) >= 1e6) return 'Rp' + trimNum(v / 1e6) + ' m';
  if (Math.abs(v) >= 1e3) return 'Rp' + trimNum(v / 1e3) + ' k';
  return formatIDR(v);
}

function trimNum(x) {
  // The UI is in English, so the compact form uses a decimal point
  // (Rp5.4 m); full amounts keep Indonesian thousand dots via formatIDR.
  return (Math.round(x * 10) / 10).toString();
}

export function formatPct(x, digits = 1) {
  return (Math.round(x * 10 ** digits) / 10 ** digits).toString().replace('.', ',') + '%';
}

// Parse what a person types into a money field: digits, dots and commas are
// grouping/decimal marks, "rb"/"ribu" = thousand, "jt"/"juta" = million.
export function parseIDR(text) {
  if (typeof text === 'number') return text;
  let t = String(text || '').toLowerCase().replace(/rp/g, '').trim();
  if (!t) return 0;
  let mult = 1;
  if (/jt|juta/.test(t)) mult = 1e6;
  else if (/rb|ribu/.test(t)) mult = 1e3;
  t = t.replace(/jt|juta|rb|ribu/g, '').trim();
  t = t.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  const v = parseFloat(t);
  return Number.isFinite(v) ? Math.round(v * mult) : 0;
}
