// Video Studio Pro — admin API (Vercel serverless function).
// Holds the Supabase SECRET key in a server-only env var and never exposes it to the browser.
// Every request must carry the admin password in the x-admin-pass header; it is checked in constant time.
//
// Required Vercel environment variables (Project → Settings → Environment Variables):
//   SUPABASE_URL     e.g. https://wlzbckhezecwllgreimt.supabase.co
//   SUPABASE_SECRET  the Supabase secret key (sb_secret_...). Server-only. Never in the browser.
//   ADMIN_PASSWORD   the password you type to open the panel.
const crypto = require('node:crypto');

function timingEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  if (x.length !== y.length) { crypto.timingSafeEqual(x, x); return false; }
  return crypto.timingSafeEqual(x, y);
}

async function sb(path, init = {}) {
  const url = process.env.SUPABASE_URL.replace(/\/+$/, '') + path;
  const key = process.env.SUPABASE_SECRET;
  const r = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', apikey: key, Authorization: 'Bearer ' + key, ...(init.headers || {}) },
  });
  const text = await r.text();
  let body; try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  return { status: r.status, body };
}

module.exports = async (req, res) => {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET || !process.env.ADMIN_PASSWORD) {
    return res.status(500).json({ error: 'Server env vars missing (SUPABASE_URL, SUPABASE_SECRET, ADMIN_PASSWORD).' });
  }
  if (!timingEqual(req.headers['x-admin-pass'] || '', process.env.ADMIN_PASSWORD)) {
    return res.status(401).json({ error: 'unauthorized' });
  }

  try {
    if (req.method === 'GET') {
      const r = await sb('/rest/v1/licenses?select=id,email,status,device_id,device_label,note,created_at,last_seen&order=created_at.desc');
      return res.status(r.status).json(r.body);
    }

    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const { action } = b;

      if (action === 'create') {
        const r = await sb('/rest/v1/rpc/vs_admin_create', { method: 'POST', body: JSON.stringify({ p_email: b.email, p_pass: b.password, p_status: b.status || 'allowed' }) });
        return res.status(200).json(r.body);
      }
      if (action === 'setpass') {
        const r = await sb('/rest/v1/rpc/vs_admin_setpass', { method: 'POST', body: JSON.stringify({ p_email: b.email, p_pass: b.password }) });
        return res.status(200).json(r.body);
      }
      if (!b.id) return res.status(400).json({ error: 'id required' });
      const q = '/rest/v1/licenses?id=eq.' + encodeURIComponent(b.id);

      if (action === 'status') {
        if (!['allowed', 'blocked', 'pending'].includes(b.value)) return res.status(400).json({ error: 'bad status' });
        // blocking or suspending also drops the session so the app locks at its next check
        const patch = b.value === 'allowed' ? { status: 'allowed' } : { status: b.value, token: null };
        const r = await sb(q, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(patch) });
        return res.status(r.status < 300 ? 200 : r.status).json({ ok: r.status < 300 });
      }
      if (action === 'reset_device') {
        const r = await sb(q, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ device_id: null, device_label: null, token: null }) });
        return res.status(r.status < 300 ? 200 : r.status).json({ ok: r.status < 300 });
      }
      if (action === 'note') {
        const r = await sb(q, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ note: String(b.value || '').slice(0, 500) }) });
        return res.status(r.status < 300 ? 200 : r.status).json({ ok: r.status < 300 });
      }
      if (action === 'delete') {
        const r = await sb(q, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
        return res.status(r.status < 300 ? 200 : r.status).json({ ok: r.status < 300 });
      }
      return res.status(400).json({ error: 'unknown action' });
    }

    res.status(405).json({ error: 'method' });
  } catch (e) {
    res.status(500).json({ error: String(e && e.message || e) });
  }
};
