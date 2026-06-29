export default function Cm2Cell({ tw, lw }) {
  if (tw == null) return <span style={{ color: '#bbb' }}>—</span>;
  const bad   = tw < 10;
  const delta = lw != null ? (tw - lw).toFixed(1) : null;
  const dcol  = delta != null ? (delta >= 0 ? '#1a7a1a' : '#cc2200') : null;
  return (
    <div style={{ textAlign: 'center' }}>
      <span style={bad ? {
        background: '#ffebee', color: '#cc2200', fontWeight: 700,
        padding: '1px 4px', borderRadius: 3,
      } : {}}>
        {tw.toFixed(0)}%
      </span>
      {delta != null && (
        <div style={{ fontSize: 10, color: dcol }}>
          {delta >= 0 ? '+' : ''}{delta}pp
        </div>
      )}
    </div>
  );
}
