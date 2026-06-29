export const config = { api: { bodyParser: false } };

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => { raw += chunk; });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : null); }
      catch { resolve(raw); }
    });
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  try {
    const token = process.env.DB_TOKEN;
    const host  = process.env.DB_HOST;

    if (!token || !host) {
      return res.status(500).json({ error: 'DB_TOKEN or DB_HOST not configured in Vercel env vars' });
    }

    const slugParts = Array.isArray(req.query.slug) ? req.query.slug : [req.query.slug].filter(Boolean);
    const path      = '/' + slugParts.join('/');
    const target    = `${host}${path}`;

    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    const body    = hasBody ? await readBody(req) : null;

    const upstream = await fetch(target, {
      method:  req.method,
      headers: {
        Authorization:  `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept:         'application/json',
      },
      ...(body != null ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}),
    });

    const text = await upstream.text();
    let data;
    try { data = JSON.parse(text); }
    catch { data = { raw: text }; }

    res.status(upstream.status).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
}
