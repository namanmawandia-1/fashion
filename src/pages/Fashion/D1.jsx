import Card from '../../components/Card';

export default function FashionD1() {
  return (
    <Card>
      <h2 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 800 }}>Fashion GV — D1 Summary</h2>
      <p style={{ color: '#888', fontSize: 13 }}>
        Full prior-day report vs D8 / D15, with brand diagnostics and city breakdown.<br />
        Coming soon — run <code>fashion_d1_email.py</code> on Databricks for the HTML+email version.
      </p>
    </Card>
  );
}
