export default function Commentary({ lines }) {
  if (!lines?.length) return null;
  return (
    <div style={{
      background: '#fffde7', borderLeft: '4px solid #f9a825',
      borderRadius: 6, padding: '12px 16px', fontSize: 12.5, lineHeight: 1.8,
    }}>
      {lines.map((line, i) => (
        <p key={i} style={{ margin: '0 0 4px' }}>
          {i === 0 ? '📊 ' : '• '}
          <span dangerouslySetInnerHTML={{ __html: line }} />
        </p>
      ))}
    </div>
  );
}
