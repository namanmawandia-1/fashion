import { flt, pct, rl } from './format';

export function buildCommentary(cat, totals, brands, cities) {
  const T  = p => totals.find(r => r.new_category === cat && r.period === p) ?? {};
  const Tw = T('TW'), Lw = T('LW');
  const revTw = flt(Tw.rev_lac), revLw = flt(Lw.rev_lac);
  const cm2Tw = flt(Tw.cm2_pct), cm2Lw = flt(Lw.cm2_pct);
  const wow   = pct(revTw, revLw);
  const cm2d  = cm2Tw != null && cm2Lw != null ? +(cm2Tw - cm2Lw).toFixed(1) : null;

  const catBrands  = brands.filter(b => b.new_category === cat);
  const twNames    = new Set(catBrands.filter(b => b.period === 'TW').map(b => b.merchant_name));
  const lwNames    = new Set(catBrands.filter(b => b.period === 'LW').map(b => b.merchant_name));

  const getBoth = nm => ({
    tw: catBrands.find(b => b.merchant_name === nm && b.period === 'TW'),
    lw: catBrands.find(b => b.merchant_name === nm && b.period === 'LW'),
  });

  const perf = [];
  twNames.forEach(nm => {
    if (!lwNames.has(nm)) return;
    const { tw, lw } = getBoth(nm);
    const r1 = flt(tw?.rev_lac), r8 = flt(lw?.rev_lac);
    if (r8 != null && r8 >= 0.5) perf.push({ nm, p: pct(r1, r8) });
  });

  const gainers = perf.filter(x => (x.p ?? -999) > 10).sort((a, b) => (b.p ?? -999) - (a.p ?? -999));
  const losers  = perf.filter(x => (x.p ?? 0) < -10).sort((a, b) => (a.p ?? 0) - (b.p ?? 0));
  const dropped = [...lwNames].filter(nm => !twNames.has(nm));

  const catCities = cities.filter(r => r.new_category === cat);
  const twCities  = catCities.filter(r => r.period === 'TW');
  const lwCMap    = Object.fromEntries(catCities.filter(r => r.period === 'LW').map(r => [r.city, r]));
  const cityPerf  = twCities.map(r => ({ city: r.city, p: pct(flt(r.rev_lac), flt(lwCMap[r.city]?.rev_lac)) }))
    .filter(x => flt(lwCMap[x.city]?.rev_lac) >= 0.5);
  const worstCity = cityPerf.sort((a, b) => (a.p ?? 0) - (b.p ?? 0))[0];
  const bestCity  = cityPerf.sort((a, b) => (b.p ?? -999) - (a.p ?? -999))[0];

  const lines = [];
  const mag = Math.abs(wow ?? 0);
  const dir = (wow ?? 0) >= 0 ? 'up' : 'down';
  const tone = mag < 5 ? 'broadly flat' : mag < 15 ? `${dir === 'up' ? 'solid' : 'soft'} ${dir} ${mag.toFixed(0)}%` : `${dir === 'up' ? 'strong' : 'sharp'} ${dir} ${mag.toFixed(0)}%`;

  lines.push(`Revenue closed at <b>${rl(revTw)}</b> vs <b>${rl(revLw)}</b> last week — <b>${tone} WoW</b> (${(wow ?? 0) >= 0 ? '+' : ''}${(wow ?? 0).toFixed(1)}%).`);

  if (cm2d != null) {
    if (Math.abs(cm2d) >= 0.5) {
      const cm2dir = cm2d > 0 ? 'improved' : 'compressed';
      let note = `CM2% ${cm2dir} ${cm2d > 0 ? '+' : ''}${cm2d}pp to ${cm2Tw?.toFixed(0)}% (from ${cm2Lw?.toFixed(0)}% LW)`;
      if ((wow ?? 0) >= 0 && cm2d > 0) note += ' — efficient growth.';
      else if ((wow ?? 0) >= 0 && cm2d < 0) note += ' — growth via higher subsidies, watch margin.';
      else if ((wow ?? 0) < 0 && cm2d > 0) note += ' — volume fell but margin held.';
      else note += ' — both volume and margin declined.';
      lines.push(note);
    } else {
      lines.push(`CM2% steady at ${cm2Tw?.toFixed(0)}% (vs ${cm2Lw?.toFixed(0)}% LW).`);
    }
  }

  if (gainers.length) lines.push(`Top growers: ${gainers.slice(0, 3).map(x => `${x.nm} (+${x.p?.toFixed(0)}%)`).join(', ')}.`);
  if (losers.length)  lines.push(`Brands under pressure: ${losers.slice(0, 3).map(x => `${x.nm} (${x.p?.toFixed(0)}%)`).join(', ')}.`);
  if (dropped.length) lines.push(`${dropped.length} brand${dropped.length > 1 ? 's' : ''} with zero TW transactions: ${dropped.slice(0, 5).join(', ')}${dropped.length > 5 ? '...' : ''}.`);
  if (worstCity && (worstCity.p ?? 0) < -10) {
    lines.push(`Weakest city: <b>${worstCity.city}</b> (${worstCity.p?.toFixed(0)}% WoW).${bestCity && bestCity.city !== worstCity.city ? ` Strongest: ${bestCity.city} (${(bestCity.p ?? 0) >= 0 ? '+' : ''}${bestCity.p?.toFixed(0)}%).` : ''}`);
  }

  return lines;
}
