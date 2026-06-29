export default function KpiCard({ label, value, sub, variant = 'blue' }) {
  const border = { green: '#2e9e2e', red: '#cc2200', blue: '#1565c0' }[variant] ?? '#1565c0';
  return (
    <div style={{
      background: '#f8f9fa', borderRadius: 6, padding: '10px 14px',
      borderLeft: `3px solid ${border}`, flex: 1, minWidth: 120,
    }}>
      <div style={{ fontSize: 10, color: '#999', textTransform: 'uppercase', letterSpacing: '.5px' }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 800, margin: '3px 0' }}>{value ?? '—'}</div>
      {sub && <div style={{ fontSize: 11, color: '#888' }}>{sub}</div>}
    </div>
  );
}
