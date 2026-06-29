import Card from '../../components/Card';

export default function FashionD0() {
  return (
    <Card>
      <h2 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 800 }}>Fashion GV — D0 Live</h2>
      <p style={{ color: '#888', fontSize: 13 }}>
        Real-time same-hour report vs D8 / D15.<br />
        Coming soon — run <code>gen_fashion_d0_today.py</code> on Databricks for the HTML version.
      </p>
    </Card>
  );
}
