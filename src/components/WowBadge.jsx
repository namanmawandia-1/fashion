export default function WowBadge({ pct }) {
  if (pct == null) return <span style={{ color: '#bbb' }}>—</span>;
  const up  = pct >= 0;
  const col = up ? '#1a7a1a' : '#cc2200';
  return (
    <span style={{ color: col, fontWeight: 700 }}>
      {up ? '▲' : '▼'}{Math.abs(pct).toFixed(1)}%
    </span>
  );
}
