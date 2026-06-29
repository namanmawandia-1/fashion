export const flt = v => (v != null && v !== '' ? parseFloat(v) : null);
export const intt = v => (v != null && v !== '' ? Math.round(parseFloat(v)) : null);

export function pct(a, b) {
  const fa = flt(a), fb = flt(b);
  if (fa == null || fb == null || fb === 0) return null;
  return Math.round(((fa - fb) / Math.abs(fb)) * 1000) / 10;
}

export function rl(v, d = 2) {
  if (v == null) return '—';
  return `₹${parseFloat(v).toFixed(d)}L`;
}

export function fmtK(v) {
  if (v == null) return '—';
  v = parseFloat(v);
  if (v >= 1e6) return `${(v / 1e6).toFixed(1)}M`;
  if (v >= 1000) return `${Math.round(v / 1000)}K`;
  return String(Math.round(v));
}

export function rowClass(p) {
  if (p == null) return '';
  if (p >= 0) return 'row-green';
  if (p >= -10) return 'row-amber';
  return 'row-red';
}
