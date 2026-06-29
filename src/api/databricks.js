// In dev:  Vite proxies /api/db → Databricks (vite.config.js), token sent client-side
// In prod: Vercel function at api/db/[...slug].js proxies server-side, token in Vercel env
const IS_DEV = import.meta.env.DEV;
const BASE   = '/api/db';

// Token only needed in dev (Vite proxy doesn't inject it; Vercel function does in prod)
const TOKEN  = import.meta.env.VITE_DB_TOKEN ?? '';
const WH     = import.meta.env.VITE_DB_WH;

export const DB = import.meta.env.VITE_DB_SCHEMA;

function authHeader() {
  // In dev send the token; in prod the Vercel function injects it server-side
  return IS_DEV && TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {};
}

export async function runSQL(sql) {
  const res = await fetch(`${BASE}/api/2.0/sql/statements`, {
    method:  'POST',
    headers: { ...authHeader(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      statement:    sql,
      warehouse_id: WH,
      wait_timeout: '50s',
      disposition:  'INLINE',
      format:       'JSON_ARRAY',
    }),
  });

  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);

  let data = await res.json();
  const sid = data.statement_id;

  for (let i = 0; i < 90; i++) {
    const st = data?.status?.state;
    if (['SUCCEEDED', 'FAILED', 'CANCELED', 'CLOSED'].includes(st)) break;
    await new Promise(r => setTimeout(r, 3000));
    const poll = await fetch(`${BASE}/api/2.0/sql/statements/${sid}`, {
      headers: authHeader(),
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
