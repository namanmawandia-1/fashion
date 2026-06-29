import { useMemo } from 'react';
import Card        from './Card';
import KpiCard     from './KpiCard';
import Commentary  from './Commentary';
import BrandTable  from './BrandTable';
import CityTable   from './CityTable';
import { flt, intt, pct, rl } from '../utils/format';
import { buildCommentary }     from '../utils/commentary';
import { TW_LABEL, LW_LABEL }  from '../hooks/useWeeklyData';

export default function WeeklyReport({ cat, title, data }) {
  const { totals, brands, cities, vis, gvsOos, mbOos, expiry } = data;
  const isFashion = cat === 'Fashion Offline';

  const T  = p => totals?.find(r => r.new_category === cat && r.period === p) ?? {};
  const Tw = T('TW'), Lw = T('LW');

  const revTw  = flt(Tw.rev_lac),  revLw  = flt(Lw.rev_lac);
  const gmvTw  = flt(Tw.gmv_lac),  gmvLw  = flt(Lw.gmv_lac);
  const cm2Tw  = flt(Tw.cm2_pct),  cm2Lw  = flt(Lw.cm2_pct);
  const txnsTw = intt(Tw.txns),    txnsLw  = intt(Lw.txns);
  const aovTw  = intt(Tw.aov),     aovLw   = intt(Lw.aov);
  const wowRev = pct(revTw, revLw);
  const wowTxn = pct(txnsTw, txnsLw);
  const cm2d   = cm2Tw != null && cm2Lw != null ? +(cm2Tw - cm2Lw).toFixed(1) : null;

  const commentary = useMemo(() =>
    totals && brands && cities ? buildCommentary(cat, totals, brands, cities) : [],
  [totals, brands, cities, cat]);

  const catBrands = (brands ?? []).filter(b => b.new_category === cat);
  const catCities = (cities ?? []).filter(r => r.new_category === cat);
  const twCnt = new Set(catBrands.filter(b => b.period === 'TW').map(b => b.merchant_name)).size;
  const lwCnt = new Set(catBrands.filter(b => b.period === 'LW').map(b => b.merchant_name)).size;

  return (
    <>
      {/* Header card */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 6 }}>
          <h1 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{title}</h1>
          <span style={{ fontSize: 12, color: '#888' }}>Week-on-Week · {TW_LABEL} vs {LW_LABEL}</span>
        </div>
        <div style={{ fontSize: 11.5, color: '#999', marginBottom: 14 }}>
          {twCnt} active brands TW · {lwCnt} LW
          {isFashion && ` · ${gvsOos?.size ?? 0} GV OOS · ${mbOos?.size ?? 0} MB OOS`}
        </div>

        {/* KPI row */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          <KpiCard label="Revenue TW" value={rl(revTw)} sub={`LW: ${rl(revLw)} · ${(wowRev ?? 0) >= 0 ? '+' : ''}${(wowRev ?? 0).toFixed(1)}% WoW`} variant={(wowRev ?? 0) >= 0 ? 'green' : 'red'} />
          <KpiCard label="CM2% TW" value={cm2Tw != null ? `${cm2Tw.toFixed(0)}%` : '—'} sub={`LW: ${cm2Lw?.toFixed(0) ?? '—'}% · ${cm2d != null ? `${cm2d >= 0 ? '+' : ''}${cm2d}pp` : ''}`} variant={(cm2d ?? 0) >= 0 ? 'green' : 'red'} />
          <KpiCard label="Txns TW" value={txnsTw?.toLocaleString() ?? '—'} sub={`LW: ${txnsLw?.toLocaleString() ?? '—'} · ${(wowTxn ?? 0) >= 0 ? '+' : ''}${(wowTxn ?? 0).toFixed(1)}%`} variant={(wowTxn ?? 0) >= 0 ? 'green' : 'red'} />
          <KpiCard label="AOV TW" value={aovTw ? `₹${aovTw.toLocaleString()}` : '—'} sub={`LW: ₹${aovLw?.toLocaleString() ?? '—'}`} />
          <KpiCard label="GMV TW" value={rl(gmvTw)} sub={`LW: ${rl(gmvLw)} · ${pct(gmvTw, gmvLw) != null ? `${(pct(gmvTw, gmvLw) ?? 0) >= 0 ? '+' : ''}${pct(gmvTw, gmvLw)?.toFixed(1)}%` : ''}`} variant={(pct(gmvTw, gmvLw) ?? 0) >= 0 ? 'green' : 'red'} />
          <KpiCard label="Brands Active" value={String(twCnt)} sub={`LW: ${lwCnt} · ${lwCnt - twCnt} dropped`} />
        </div>

        <Commentary lines={commentary} />
      </Card>

      {/* Brand table */}
      <Card title={`Brand Performance — ${TW_LABEL} vs ${LW_LABEL}`}>
        <BrandTable
          brands={catBrands}
          vis={vis}
          gvsOos={isFashion ? gvsOos : undefined}
          mbOos={isFashion ? mbOos : undefined}
          showStock={isFashion}
          twLabel={TW_LABEL}
          lwLabel={LW_LABEL}
        />
      </Card>

      {/* City table */}
      <Card title={`City Revenue — ${TW_LABEL} vs ${LW_LABEL}`}>
        <CityTable cities={catCities} />
      </Card>

      {/* OOS (fashion only) */}
      {isFashion && (gvsOos?.size > 0 || mbOos?.size > 0 || expiry?.length > 0) && (
        <Card title="GV OOS · MinBill OOS · Expiry">
          <p style={{ fontSize: 11.5, color: '#888', margin: '0 0 10px' }}>
            OOS started Jun 29 — no weekly revenue impact.
          </p>
          {gvsOos?.size > 0 && (
            <>
              <b style={{ fontSize: 11.5 }}>GV OOS ({gvsOos.size} brands)</b>
              <table style={{ borderCollapse: 'collapse', width: '100%', marginTop: 6, fontSize: 11.5 }}>
                <thead><tr>
                  {['Brand', 'Status', 'Voucher'].map(h => <th key={h} style={{ background: '#f5f5f5', padding: '5px 8px', textAlign: 'left', borderBottom: '2px solid #e0e0e0', fontWeight: 600, fontSize: 11 }}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {[...gvsOos].map(nm => (
                    <tr key={nm}>
                      <td style={{ padding: '5px 8px', borderBottom: '1px solid #f2f2f2' }}><b>{nm}</b></td>
                      <td style={{ padding: '5px 8px', borderBottom: '1px solid #f2f2f2' }}><span style={{ background: '#ffebee', color: '#cc2200', padding: '2px 6px', borderRadius: 4, fontSize: 10.5 }}>OOS</span></td>
                      <td style={{ padding: '5px 8px', borderBottom: '1px solid #f2f2f2', color: '#888' }}>—</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
          {expiry?.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <b style={{ fontSize: 11.5 }}>Expiring ≤30 Days ({expiry.length})</b>
              <table style={{ borderCollapse: 'collapse', width: '100%', marginTop: 6, fontSize: 11.5 }}>
                <thead><tr>
                  {['Brand', 'Offer', 'Expiry', 'Days Left'].map(h => <th key={h} style={{ background: '#f5f5f5', padding: '5px 8px', textAlign: 'left', borderBottom: '2px solid #e0e0e0', fontWeight: 600, fontSize: 11 }}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {expiry.map((row, i) => {
                    const days = parseInt(row.expiring_days);
                    return (
                      <tr key={i}>
                        <td style={{ padding: '5px 8px', borderBottom: '1px solid #f2f2f2' }}><b>{row.merchant_name}</b></td>
                        <td style={{ padding: '5px 8px', borderBottom: '1px solid #f2f2f2', color: '#555' }}>{row.Voucher_Text?.slice(0, 40)}</td>
                        <td style={{ padding: '5px 8px', borderBottom: '1px solid #f2f2f2' }}>{row.expiry_date}</td>
                        <td style={{ padding: '5px 8px', borderBottom: '1px solid #f2f2f2' }}>
                          <span style={{ background: days <= 7 ? '#ffebee' : '#fff3e0', color: days <= 7 ? '#cc2200' : '#c06000', padding: '2px 6px', borderRadius: 4, fontSize: 10.5, fontWeight: 600 }}>{days}d</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </>
  );
}
