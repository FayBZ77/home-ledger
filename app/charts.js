// HomeLedger charts: hand-built SVG, no library, no network.
// donutChart renders a category split; barChart renders a small vertical bar
// series. Both return an SVG string the view inserts into the page.

import { money, moneyShort } from './format.js';

const FALLBACK = '#8a8a7a';

export function donutChart(slices, size = 220) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  if (total <= 0) return '<p class="muted">No spending recorded yet.</p>';
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const hole = r * 0.62;
  let angle = -Math.PI / 2;
  let paths = '';
  for (const slice of slices) {
    const frac = slice.value / total;
    const sweep = frac * Math.PI * 2;
    const large = sweep > Math.PI ? 1 : 0;
    const x1 = cx + r * Math.cos(angle);
    const y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(angle + sweep);
    const y2 = cy + r * Math.sin(angle + sweep);
    const ix1 = cx + hole * Math.cos(angle + sweep);
    const iy1 = cy + hole * Math.sin(angle + sweep);
    const ix2 = cx + hole * Math.cos(angle);
    const iy2 = cy + hole * Math.sin(angle);
    paths += '<path d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
      ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
      ' L ' + ix1.toFixed(1) + ' ' + iy1.toFixed(1) +
      ' A ' + hole.toFixed(1) + ' ' + hole.toFixed(1) + ' 0 ' + large + ' 0 ' + ix2.toFixed(1) + ' ' + iy2.toFixed(1) +
      ' Z" fill="' + (slice.color || FALLBACK) + '"><title>' + slice.label + ': ' + money(slice.value) + '</title></path>';
    angle += sweep;
  }
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size +
    '" role="img" aria-label="Spending by category chart">' + paths +
    '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" font-size="15" fill="#5c6b62">Spent so far</text>' +
    '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="21" font-weight="700" fill="#22302a">' +
    moneyShort(total) + '</text></svg>';
}

export function barChart(bars, height = 190) {
  const max = Math.max(1, ...bars.map((b) => b.value));
  const width = 300;
  const gap = 14;
  const barWidth = (width - gap * (bars.length + 1)) / bars.length;
  let rects = '';
  bars.forEach((bar, i) => {
    const h = Math.max(3, Math.round((bar.value / max) * (height - 34)));
    const x = gap + i * (barWidth + gap);
    const y = height - 24 - h;
    rects += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + barWidth.toFixed(1) +
      '" height="' + h + '" rx="4" fill="' + (bar.color || '#1d4a3a') + '">' +
      '<title>' + bar.label + ': ' + money(bar.value) + '</title></rect>' +
      '<text x="' + (x + barWidth / 2).toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" font-size="12" fill="#5c6b62">' +
      bar.label + '</text>' +
      '<text x="' + (x + barWidth / 2).toFixed(1) + '" y="' + (y - 5) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#22302a">' +
      moneyShort(bar.value) + '</text>';
  });
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" width="100%" role="img" aria-label="Bar chart">' + rects + '</svg>';
}
