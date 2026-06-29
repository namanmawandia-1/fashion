import WowBadge from './WowBadge';
import Cm2Cell  from './Cm2Cell';
import { flt, intt, pct, rl, rowClass } from '../utils/format';

export default function CityTable({ cities }) {
  if (!cities?.length) return <p style={{ color: '#aaa' }}>No city data.</p>;

  const twRows = cities.filter(r => r.period === 'TW');
  const lwMap  = Object.fromEntries(cities.filter(r => r.period === 'LW').map(r => [r.city, r]));
  const order  = [...twRows].sort((a, b) => (flt(b.rev_lac) ?? 0) - (flt(a.rev_lac) ?? 0)).slice(0, 12);

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 11.5 }}>
        <thead>
          <tr>
            {['City', 'TW Rev', 'LW Rev', 'WoW', 'Txns', 'CM2% TW (pp)'].map(h => (
              <th key={h} style={{
                background: '#f5f5f5', textAlign: h === 'City' ? 'left' : 'center',
                padding: '6px 8px', fontWeight: 600, color: '#444',
                borderBottom: '2px solid #e0e0e0', fontSize: 11, whiteSpace: 'nowrap',
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {order.map(row => {
            const lw = lwMap[row.city] ?? {};
            const p  = pct(flt(row.rev_lac), flt(lw.rev_lac));
            const bg = { 'row-green': '#f4fdf4', 'row-amber': '#fffdf0', 'row-red': '#fff6f6' }[rowClass(p)] ?? '';
            return (
              <tr key={row.city} style={{ background: bg }}>
                <td style={{ padding: '5px 8px', borderBottom: '1px solid #f2f2f2', fontSize: 11.5 }}>
                  <b>{row.city}</b>{(p ?? 0) <= -15 && ' ⚠'}
                </td>
                {[rl(flt(row.rev_lac)), rl(flt(lw.rev_lac))].map((v, i) => (
                  <td key={i} style={{ padding: '5px 8px', borderBottom: '1px solid #f2f2f2', textAlign: 'center', color: i === 1 ? '#bbb' : undefined, fontSize: 11.5 }}>{v}</td>
                ))}
                <td style={{ padding: '5px 8px', borderBottom: '1px solid #f2f2f2', textAlign: 'center' }}>
                  <WowBadge pct={p} />
                </td>
                <td style={{ padding: '5px 8px', borderBottom: '1px solid #f2f2f2', textAlign: 'center', fontSize: 11.5 }}>
                  {intt(row.txns)?.toLocaleString() ?? '—'}
                </td>
                <td style={{ padding: '5px 8px', borderBottom: '1px solid #f2f2f2', textAlign: 'center' }}>
                  <Cm2Cell tw={flt(row.cm2_pct)} lw={flt(lw.cm2_pct)} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
