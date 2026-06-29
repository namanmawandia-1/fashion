const HOST  = import.meta.env.VITE_DB_HOST;
const TOKEN = import.meta.env.VITE_DB_TOKEN;
const WH    = import.meta.env.VITE_DB_WH;

export const DB = import.meta.env.VITE_DB_SCHEMA;

export async function runSQL(sql) {
  const res = await fetch(`${HOST}/api/2.0/sql/statements`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      statement: sql,
      warehouse_id: WH,
      wait_timeout: '50s',
      disposition: 'INLINE',
      format: 'JSON_ARRAY',
    }),
  });
  let data = await res.json();
  const sid = data.statement_id;

  for (let i = 0; i < 90; i++) {
    const st = data?.status?.state;
    if (['SUCCEEDED', 'FAILED', 'CANCELED', 'CLOSED'].includes(st)) break;
    await new Promise(r => setTimeout(r, 3000));
    const poll = await fetch(`${HOST}/api/2.0/sql/statements/${sid}`, {
      headers: { Authorization: `Bearer ${TOKEN}` },
    });
    data = await poll.json();
  }

  if (data?.status?.state !== 'SUCCEEDED') {
    throw new Error(data?.status?.error?.message || 'Query failed');
  }

  const cols = data.manifest.schema.columns.map(c => c.name);
  const rows = data.result?.data_array || [];
  return rows.map(r => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
}
