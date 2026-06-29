export default function Card({ title, children, style }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 8, padding: '18px 20px',
      marginBottom: 12, boxShadow: '0 1px 3px rgba(0,0,0,.07)', ...style,
    }}>
      {title && (
        <div style={{
          fontSize: 11, fontWeight: 700, color: '#555', textTransform: 'uppercase',
          letterSpacing: '.7px', borderBottom: '2px solid #f0f0f0', paddingBottom: 6, marginBottom: 12,
        }}>{title}</div>
      )}
      {children}
    </div>
  );
}
