// Cashfree payment webhook. Cashfree posts here (order_meta.notify_url) when a payment succeeds or fails.
// Signature: base64(HMAC-SHA256(x-webhook-timestamp + raw body, client secret)). Unsigned or wrong -> 401.
const URL_ = Deno.env.get('SUPABASE_URL')!;
const KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const H = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
const db = async (p: string, init: RequestInit = {}) => {
  const r = await fetch(`${URL_}/rest/v1/${p}`, { ...init, headers: { ...H, ...(init.headers || {}) } });
  const t = await r.text(); if (!r.ok) throw new Error(`DB ${r.status}: ${t.slice(0, 200)}`); return t ? JSON.parse(t) : null;
};

async function hmac(secret: string, data: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(data)));
  let s = ''; for (const x of sig) s += String.fromCharCode(x); return btoa(s);
}
function same(a: string, b: string) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('ok');
  const raw = await req.text();
  const sig = req.headers.get('x-webhook-signature') || '';
  const ts = req.headers.get('x-webhook-timestamp') || '';
  if (!sig || !ts) return new Response('missing signature', { status: 401 });
  // a webhook can come from either environment; accept the one whose secret matches
  const rows: { k: string; v: string }[] = await db('private_config?select=k,v&k=in.(cf_sandbox_secret,cf_production_secret)');
  let ok = false;
  for (const r of rows) if (same(await hmac(r.v, ts + raw), sig)) { ok = true; break; }
  if (!ok) return new Response('bad signature', { status: 401 });

  let ev: any; try { ev = JSON.parse(raw); } catch { return new Response('bad json', { status: 400 }); }
  const pgId = ev?.data?.order?.order_id;
  const pay = ev?.data?.payment || {};
  if (!pgId) return new Response('ok');
  const [o] = await db(`orders?select=id,code,total,pay_status&pg_order_id=eq.${encodeURIComponent(pgId)}`);
  if (!o) { console.warn('webhook for unknown order', pgId); return new Response('ok'); }

  if (ev.type === 'PAYMENT_SUCCESS_WEBHOOK' && pay.payment_status === 'SUCCESS') {
    await db('rpc/payment_received', { method: 'POST', body: JSON.stringify({ p_order: o.id, p_pg_order: pgId, p_payment: ((raw.match(/"cf_payment_id"\s*:\s*"?(\d+)/) || [])[1]) || String(pay.cf_payment_id || ''), p_amount: Number(pay.payment_amount || ev.data.order.order_amount || 0) }) });
  } else if (ev.type === 'PAYMENT_FAILED_WEBHOOK' || ev.type === 'PAYMENT_USER_DROPPED_WEBHOOK') {
    if (o.pay_status !== 'paid') {
      await db('order_events', { method: 'POST', body: JSON.stringify({ order_id: o.id, kind: 'payment', note: `Online payment ${ev.type === 'PAYMENT_FAILED_WEBHOOK' ? 'failed' : 'abandoned'}${pay.payment_message ? ': ' + String(pay.payment_message).slice(0, 120) : ''}` }), headers: { Prefer: 'return=minimal' } });
    }
  }
  return new Response('ok');
});
