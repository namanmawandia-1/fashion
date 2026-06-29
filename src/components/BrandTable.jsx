import WowBadge from './WowBadge';
import Cm2Cell  from './Cm2Cell';
import { flt, intt, pct, rl, fmtK, rowClass } from '../utils/format';

const TH = ({ children, center }) => (
  <th style={{
    background: '#f5f5f5', textAlign: center ? 'center' : 'left',
    padding: '6px 8px', fontWeight: 600, color: '#444',
    borderBottom: '2px solid #e0e0e0', whiteSpace: 'nowrap', fontSize: 11,
  }}>{children}</th>
);
const TD = ({ children, center, style }) => (
  <td style={{ padding: '5px 8px', borderBottom: '1px solid #f2f2f2', textAlign: center ? 'center' : 'left', verticalAlign: 'middle', lineHeight: 1.4, fontSize: 11.5, ...style }}>
    {children}
  </td>
);

function SectionHeader({ label, span }) {
  return (
    <tr>
      <td colSpan={span} style={{
        background: '#f5f5f5', fontSize: 10, fontWeight: 700, color: '#aaa',
        textTransform: 'uppercase', letterSpacing: '.5px', padding: '4px 8px',
        borderTop: '2px solid #eee',
      }}>{label}</td>
    </tr>
  );
}

function StockBadge({ nm, gvsOos, mbOos }) {
  if (!gvsOos && !mbOos) return <span style={{ background: '#e8f5e9', color: '#1a7a1a', padding: '2px 7px', borderRadius: 4, fontSize: 10.5, fontWeight: 600 }}>✓</span>;
  if (gvsOos)            return <span style={{ background: '#ffebee', color: '#cc2200', padding: '2px 7px', borderRadius: 4, fontSize: 10.5, fontWeight: 600 }}>⊘ OOS</span>;
  if (mbOos)             return <span style={{ background: '#fff3e0', color: '#c06000', padding: '2px 7px', borderRadius: 4, fontSize: 10.5, fontWeight: 600 }}>MB OOS</span>;
}

export default function BrandTable({ brands, vis, gvsOos, mbOos, showStock, twLabel, lwLabel }) {
  const NC = showStock ? 14 : 13;

  const tw = nm => brands.find(b => b.merchant_name === nm && b.period === 'TW');
  const lw = nm => brands.find(b => b.merchant_name === nm && b.period === 'LW');

  const twNames = [...new Set(brands.filter(b => b.period === 'TW').map(b => b.merchant_name))];
  const lwNames = new Set(brands.filter(b => b.period === 'LW').map(b => b.merchant_name));
  const zeroTw  = [...lwNames].filter(nm => !twNames.includes(nm));

  const sorted = [...twNames].sort((a, b) => (flt(tw(b)?.rev_lac) ?? 0) - (flt(tw(a)?.rev_lac) ?? 0)).slice(0, 50);
  const performing = sorted.filter(nm => (pct(flt(tw(nm)?.rev_lac), flt(lw(nm)?.rev_lac)) ?? 0) >= -10);
  const flagged    = sorted.filter(nm => !performing.includes(nm));
  const zeros      = zeroTw.sort((a, b) => (flt(lw(b)?.rev_lac) ?? 0) - (flt(lw(a)?.rev_lac) ?? 0)).slice(0, 15);

  const visFor = (nm, period) => vis?.find(v => v.merchant_name === nm && v.period === period);

  function oneRow(nm, isZero = false) {
    const btw = isZero ? null : tw(nm);
    const blw = lw(nm);
    const revTw  = flt(btw?.rev_lac), revLw  = flt(blw?.rev_lac);
    const gmvTw  = flt(btw?.gmv_lac), gmvLw  = flt(blw?.gmv_lac);
    const cm2Tw  = flt(btw?.cm2_pct), cm2Lw  = flt(blw?.cm2_pct);
    const commTw = flt(btw?.comm_pct);
    const txnsTw = intt(btw?.txns);
    const pWow   = pct(revTw, revLw);
    const pGmv   = pct(gmvTw, gmvLw);

    const vtw = visFor(nm, 'TW'), vlw = visFor(nm, 'LW');
    const impTw = flt(vtw?.imp), impLw = flt(vlw?.imp);
    const pImp  = pct(impTw, impLw);

    const rcls  = isZero ? '' : rowClass(pWow);
    const bg    = rcls === 'row-green' ? '#f4fdf4' : rcls === 'row-amber' ? '#fffdf0' : rcls === 'row-red' ? '#fff6f6' : '';

    return (
      <tr key={nm} style={{ background: bg }}>
        <TD><b>{nm}</b></TD>
        <TD center>{isZero ? '—' : (revTw != null ? rl(revTw) : '—')}</TD>
        <TD center style={{ color: '#bbb' }}>{rl(revLw)}</TD>
        <TD center>{isZero ? '—' : <WowBadge pct={pWow} />}</TD>
        <TD center style={{ borderLeft: '2px solid #e8f0fe' }}>{isZero ? '—' : (gmvTw != null ? rl(gmvTw) : '—')}</TD>
        <TD center style={{ color: '#bbb' }}>{rl(gmvLw)}</TD>
        <TD center>{isZero ? '—' : <WowBadge pct={pGmv} />}</TD>
        <TD center><Cm2Cell tw={isZero ? null : cm2Tw} lw={cm2Lw} /></TD>
        <TD center>{commTw && !isZero ? `${commTw.toFixed(1)}%` : '—'}</TD>
        <TD center>{!isZero && txnsTw != null ? txnsTw.toLocaleString() : '—'}</TD>
        {showStock && (
          <TD center>
            {isZero
              ? <span style={{ color: '#bbb', fontSize: 10 }}>NoTxns</span>
              : <StockBadge nm={nm} gvsOos={gvsOos?.has(nm)} mbOos={mbOos?.has(nm)} />}
          </TD>
        )}
        <TD center>
          {impTw != null
            ? <span>{fmtK(impTw)} {pImp != null && <span style={{ color: pImp >= 0 ? '#1a7a1a' : '#cc2200', fontSize: 10 }}>({pImp >= 0 ? '+' : ''}{pImp?.toFixed(0)}%)</span>}</span>
            : <span style={{ color: '#bbb' }}>—</span>}
        </TD>
        <TD center>{vtw?.ctr != null ? `${parseFloat(vtw.ctr).toFixed(1)}%` : <span style={{ color: '#bbb' }}>—</span>}</TD>
        <TD center>{vtw?.conv != null ? `${parseFloat(vtw.conv).toFixed(1)}%` : <span style={{ color: '#bbb' }}>—</span>}</TD>
      </tr>
    );
  }

  const totalRevTw  = twNames.reduce((s, nm) => s + (flt(tw(nm)?.rev_lac) ?? 0), 0);
  const totalRevLw  = [...lwNames].reduce((s, nm) => s + (flt(lw(nm)?.rev_lac) ?? 0), 0);
  const totalGmvTw  = twNames.reduce((s, nm) => s + (flt(tw(nm)?.gmv_lac) ?? 0), 0);
  const totalGmvLw  = [...lwNames].reduce((s, nm) => s + (flt(lw(nm)?.gmv_lac) ?? 0), 0);

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 11.5 }}>
        <thead>
          <tr>
            <TH>Brand</TH>
            <TH center>TW Rev<br /><small style={{ fontWeight: 400, color: '#e07b00' }}>{twLabel}</small></TH>
            <TH center>LW Rev<br /><small style={{ fontWeight: 400, color: '#bbb' }}>{lwLabel}</small></TH>
            <TH center>Rev WoW</TH>
            <TH center><span style={{ borderLeft: '2px solid #e8f0fe', paddingLeft: 6 }}>TW GMV</span><br /><small style={{ fontWeight: 400, color: '#1565c0' }}>{twLabel}</small></TH>
            <TH center>LW GMV<br /><small style={{ fontWeight: 400, color: '#bbb' }}>{lwLabel}</small></TH>
            <TH center>GMV WoW</TH>
            <TH center>CM2%<br /><small style={{ fontWeight: 400 }}>TW (▴pp)</small></TH>
            <TH center>Comm%</TH>
            <TH center>Txns</TH>
            {showStock && <TH center>Stock</TH>}
            <TH center>Views (WoW)</TH>
            <TH center>CTR%<br /><small style={{ fontWeight: 400 }}>LW↓</small></TH>
            <TH center>Conv%<br /><small style={{ fontWeight: 400 }}>LW↓</small></TH>
          </tr>
        </thead>
        <tbody>
          {/* Totals */}
          <tr style={{ background: '#f0f4ff', fontWeight: 700, borderTop: '2px solid #c5cae9' }}>
            <TD>TOTAL ({twNames.length} TW / {lwNames.size} LW)</TD>
            <TD center>{rl(totalRevTw)}</TD>
            <TD center style={{ color: '#bbb' }}>{rl(totalRevLw)}</TD>
            <TD center><WowBadge pct={pct(totalRevTw, totalRevLw)} /></TD>
            <TD center style={{ borderLeft: '2px solid #e8f0fe' }}>{rl(totalGmvTw)}</TD>
            <TD center style={{ color: '#bbb' }}>{rl(totalGmvLw)}</TD>
            <TD center><WowBadge pct={pct(totalGmvTw, totalGmvLw)} /></TD>
            <TD center>—</TD><TD center>—</TD><TD center>—</TD>
            {showStock && <TD center>—</TD>}
            <TD center>—</TD><TD center>—</TD><TD center>—</TD>
          </tr>
          {performing.length > 0 && <>
            <SectionHeader label={`Performing (${performing.length})`} span={NC} />
            {performing.map(nm => oneRow(nm))}
          </>}
          {flagged.length > 0 && <>
            <SectionHeader label={`Flagged — Revenue down >10% (${flagged.length})`} span={NC} />
            {flagged.map(nm => oneRow(nm))}
          </>}
          {zeros.length > 0 && <>
            <SectionHeader label={`Zero TW Transactions (${zeros.length})`} span={NC} />
            {zeros.map(nm => oneRow(nm, true))}
          </>}
        </tbody>
      </table>
    </div>
  );
}
