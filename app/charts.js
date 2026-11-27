// Hand-rolled SVG charts (no library): a donut for the plan's shape and
// horizontal bars for comparisons. All values come from calc.js results.

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(cx, cy, rOuter, rInner, start, end) {
  const [sx, sy] = polar(cx, cy, rOuter, start);
  const [ex, ey] = polar(cx, cy, rOuter, end);
  const [six, siy] = polar(cx, cy, rInner, end);
  const [eix, eiy] = polar(cx, cy, rInner, start);
  const large = end - start > 180 ? 1 : 0;
  return (
    `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${rOuter} ${rOuter} 0 ${large} 1 ${ex.toFixed(1)} ${ey.toFixed(1)} ` +
    `L ${six.toFixed(1)} ${siy.toFixed(1)} A ${rInner} ${rInner} 0 ${large} 0 ${eix.toFixed(1)} ${eiy.toFixed(1)} Z`
  );
}

// segments: [{ value, color, label }] — drawn clockwise from the top.
export function donutSVG(segments, size = 220, centreTop, centreBottom) {
  const total = segments.reduce((s, x) => s + Math.max(0, x.value), 0);
  const cx = size / 2;
  const cy = size / 2;
  const rO = size / 2 - 4;
  const rI = rO * 0.62;
  let angle = 0;
  let paths = '';
  if (total <= 0) {
    paths = `<circle cx="${cx}" cy="${cy}" r="${(rO + rI) / 2}" fill="none" stroke="#e3ddd0" stroke-width="${rO - rI}"/>`;
  } else {
    for (const seg of segments) {
      const sweep = (Math.max(0, seg.value) / total) * 360;
      if (sweep > 0.5) {
        const end = Math.min(360, angle + sweep - 0.7);
        paths += `<path d="${arcPath(cx, cy, rO, rI, angle, end)}" fill="${seg.color}"><title>${seg.label}</title></path>`;
      }
      angle += sweep;
    }
  }
  return (
    `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Budget donut chart">` +
    paths +
    `<text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-top">${centreTop}</text>` +
    `<text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-bottom">${centreBottom}</text></svg>`
  );
}

// rows: [{ label, yours, benchmark, yoursText, benchText }] — paired bars,
// values are percentages; scale runs to the largest value (min 60).
export function compareBarsSVG(rows, width = 640) {
  const rowH = 64;
  const labelW = 152;
  const barW = width - labelW - 118;
  const max = Math.max(60, ...rows.flatMap((r) => [r.yours, r.benchmark]));
  let y = 6;
  let out = '';
  for (const r of rows) {
    const yw = Math.max(2, (r.yours / max) * barW);
    const bw = Math.max(2, (r.benchmark / max) * barW);
    out += `<text x="0" y="${y + 16}" class="bar-label">${r.label}</text>`;
    out += `<rect x="${labelW}" y="${y}" width="${yw}" height="15" rx="4" fill="${r.color}"/>`;
    out += `<text x="${labelW + yw + 8}" y="${y + 13}" class="bar-value">${r.yoursText}</text>`;
    out += `<rect x="${labelW}" y="${y + 24}" width="${bw}" height="15" rx="4" fill="#c9c2b2"/>`;
    out += `<text x="${labelW + bw + 8}" y="${y + 37}" class="bar-value">${r.benchText}</text>`;
    y += rowH;
  }
  return `<svg viewBox="0 0 ${width} ${y}" width="100%" role="img" aria-label="Comparison bar chart">${out}</svg>`;
}

// Single progress bar with a percentage label, used for the emergency fund.
export function progressSVG(pct, color) {
  const p = Math.max(0, Math.min(100, pct));
  return (
    `<svg viewBox="0 0 640 26" width="100%" role="img" aria-label="Progress ${p.toFixed(0)} percent">` +
    `<rect x="0" y="4" width="640" height="18" rx="9" fill="#e9e2d2"/>` +
    `<rect x="0" y="4" width="${(p / 100) * 640}" height="18" rx="9" fill="${color}"/>` +
    `<text x="320" y="19" text-anchor="middle" class="progress-text">${p.toFixed(0)}% funded</text></svg>`
  );
}
