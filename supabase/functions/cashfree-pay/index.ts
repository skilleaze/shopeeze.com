// Cashfree online payment for a Shopeiz order.
// POST { code, phone, action: 'start' | 'status' }
//  start  -> creates (or reuses) a Cashfree order for the Shopeiz order and returns its payment_session_id
//  status -> asks Cashfree whether the order is paid; marks it paid in Shopeiz if so
// The customer proves the order is theirs with its code + the mobile number used at checkout.
// Keys live in private_config (cf_env, cf_<env>_app_id, cf_<env>_secret), saved from Admin > Settings.
const URL_ = Deno.env.get('SUPABASE_URL')!;
const KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const H = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
const API_VERSION = '2025-01-01';
const SITE = 'https://shopeiz.com';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, apikey, authorization', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });

const db = async (p: string, init: RequestInit = {}) => {
  const r = await fetch(`${URL_}/rest/v1/${p}`, { ...init, headers: { ...H, ...(init.headers || {}) } });
  const t = await r.text(); if (!r.ok) throw new Error(`DB ${r.status}: ${t.slice(0, 200)}`); return t ? JSON.parse(t) : null;
};

async function config() {
  const rows: { k: string; v: string }[] = await db('private_config?select=k,v&k=like.cf_*');
  const c = Object.fromEntries(rows.map((r) => [r.k, r.v]));
  const env = c.cf_env;
  if (env !== 'sandbox' && env !== 'production') return null;
  const id = c[`cf_${env}_app_id`], secret = c[`cf_${env}_secret`];
  if (!id || !secret) return null;
  return { env, id, secret, base: env === 'production' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg' };
}
type Cfg = NonNullable<Awaited<ReturnType<typeof config>>>;

const cf = (c: Cfg, path: string, init: RequestInit = {}) => fetch(c.base + path, {
  ...init, headers: { 'Content-Type': 'application/json', 'x-api-version': API_VERSION, 'x-client-id': c.id, 'x-client-secret': c.secret, ...(init.headers || {}) },
});

async function markIfPaid(c: Cfg, o: any, pgId: string) {
  const r = await cf(c, `/orders/${encodeURIComponent(pgId)}`);
  if (!r.ok) return { paid: false, status: 'UNKNOWN' };
  const j = await r.json();
  if (j.order_status !== 'PAID') return { paid: false, status: j.order_status, session: j.payment_session_id };
  // find the successful payment id for the record
  let pay = null;
  const pr = await cf(c, `/orders/${encodeURIComponent(pgId)}/payments`);
  // cf_payment_id is longer than a JS number can hold exactly, so read it from the raw text
  if (pr.ok) { const raw = await pr.text(); const id = raw.match(/"cf_payment_id"\s*:\s*"?(\d+)/); pay = id ? id[1] : null; }
  const done = await db('rpc/payment_received', { method: 'POST', body: JSON.stringify({ p_order: o.id, p_pg_order: pgId, p_payment: pay, p_amount: Number(j.order_amount) }) });
  return { paid: done === true, status: 'PAID' };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const b = await req.json().catch(() => ({}));
    const code = String(b.code || '').trim().toUpperCase();
    let phone = String(b.phone || '').replace(/\D/g, '');
    if (phone.length === 12 && phone.startsWith('91')) phone = phone.slice(2);
    if (!/^[A-Z0-9-]{4,20}$/.test(code) || phone.length !== 10) return json({ error: 'Order not found' }, 404);
    const [o] = await db(`orders?select=id,code,phone,name,email,total,pay_method,pay_status,status,pg_order_id&code=eq.${encodeURIComponent(code)}&phone=eq.${phone}`);
    if (!o) return json({ error: 'Order not found' }, 404);
    if (o.pay_method !== 'upi') return json({ error: 'This is a cash on delivery order' }, 400);
    if (o.pay_status === 'paid') return json({ paid: true });
    if (o.status === 'cancelled') return json({ error: 'This order was cancelled' }, 400);
    const c = await config();
    if (!c) return json({ configured: false });

    if (b.action === 'status') {
      if (!o.pg_order_id) return json({ paid: false, status: 'NOT_STARTED' });
      return json(await markIfPaid(c, o, o.pg_order_id));
    }

    // start: reuse the current Cashfree order while it is still payable
    if (o.pg_order_id) {
      const s = await markIfPaid(c, o, o.pg_order_id);
      if (s.paid) return json({ paid: true });
      if (s.status === 'ACTIVE' && s.session) return json({ session: s.session, mode: c.env });
    }
    // new Cashfree order id: the Shopeiz code, then code-2, code-3… for retries after expiry
    const n = o.pg_order_id ? (Number((o.pg_order_id.match(/-(\d+)$/) || [])[1] || 1) + 1) : 1;
    const pgId = n === 1 ? o.code : `${o.code}-${n}`;
    const r = await cf(c, '/orders', { method: 'POST', body: JSON.stringify({
      order_id: pgId, order_amount: Number(o.total), order_currency: 'INR',
      customer_details: { customer_id: 'c' + phone, customer_phone: phone, customer_name: String(o.name || '').slice(0, 100) || undefined, customer_email: o.email || undefined },
      order_meta: { return_url: `${SITE}/order-confirmed?pay=${encodeURIComponent(o.code)}`, notify_url: `${URL_}/functions/v1/cashfree-webhook` },
      order_note: `Shopeiz order ${o.code}`,
    }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.payment_session_id) {
      console.error('cashfree create order', r.status, JSON.stringify(j).slice(0, 300));
      return json({ error: 'Online payment is unavailable right now. Please try again in a minute.' }, 502);
    }
    await db(`orders?id=eq.${o.id}`, { method: 'PATCH', body: JSON.stringify({ pg_order_id: pgId }), headers: { Prefer: 'return=minimal' } });
    return json({ session: j.payment_session_id, mode: c.env });
  } catch (e) {
    console.error(e);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
});
