// Vercel serverless proxy — forwards /api/db/... to Databricks REST API.
// Token lives in Vercel env (DB_TOKEN), never exposed to the browser.
export default async function handler(req, res) {
  const token = process.env.DB_TOKEN;
  const host  = process.env.DB_HOST;

  if (!token || !host) {
    return res.status(500).json({ error: 'DB_TOKEN / DB_HOST env vars not set in Vercel' });
  }

  // slug = ['api', '2.0', 'sql', 'statements'] → /api/2.0/sql/statements
  const path   = '/' + (req.query.slug ?? []).join('/');
  const target = `${host}${path}`;

  const upstream = await fetch(target, {
    method:  req.method,
    headers: {
      Authorization:  `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: req.method !== 'GET' && req.method !== 'HEAD'
      ? JSON.stringify(req.body)
      : undefined,
  });

  const data = await upstream.json();
  res.status(upstream.status).json(data);
}
