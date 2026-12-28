// Edge function "shopeiz-gsc" (deployed in the Skilleaze analytics project, which holds the Google service account secret GSC_SERVICE_ACCOUNT).
// Returns Google Search Console data for sc-domain:shopeiz.com to signed-in Shopeiz admins only.
// The caller sends its Shopeiz Supabase access token; we check it with Shopeiz's is_admin() before reading Google.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
const SZ_URL = "https://scgklhbkoezjecumzkgz.supabase.co";
const PROP = "sc-domain:shopeiz.com";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const b64u = (u: Uint8Array) => btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function token(sa: { client_email: string; private_key: string }) {
  const now = Math.floor(Date.now() / 1000);
  const enc = (o: unknown) => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const unsigned = enc({ alg: "RS256", typ: "JWT" }) + "." + enc({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/webmasters.readonly", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 });
  const pem = sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned)));
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + unsigned + "." + b64u(sig) });
  const j = await r.json();
  if (!j.access_token) throw new Error("Google sign-in failed");
  return j.access_token as string;
}
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const { access_token, anon, from, to } = await req.json();
    if (!access_token || !anon) return json({ error: "Not signed in" }, 401);
    const ok = await fetch(SZ_URL + "/rest/v1/rpc/is_admin", { method: "POST", headers: { apikey: anon, Authorization: "Bearer " + access_token, "Content-Type": "application/json" }, body: "{}" })
      .then((r) => (r.ok ? r.json() : false)).catch(() => false);
    if (ok !== true) return json({ error: "Only Shopeiz admins can see this" }, 401);
    const raw = Deno.env.get("GSC_SERVICE_ACCOUNT") || "";
    if (!raw) return json({ setup: true });
    const sa = JSON.parse(raw);
    const tk = await token(sa);
    const q = async (dims: string[], rowLimit: number) => {
      const r = await fetch("https://www.googleapis.com/webmasters/v3/sites/" + encodeURIComponent(PROP) + "/searchAnalytics/query", {
        method: "POST", headers: { Authorization: "Bearer " + tk, "Content-Type": "application/json" },
        body: JSON.stringify({ startDate: from, endDate: to, dimensions: dims, rowLimit }) });
      const j = await r.json();
      if (j.error) { const e = new Error(j.error.message || "Search Console error") as Error & { code?: number }; e.code = j.error.code; throw e; }
      return j.rows || [];
    };
    try {
      const [queries, pages, countries, devices, dates, qp] = await Promise.all([q(["query"], 100), q(["page"], 50), q(["country"], 20), q(["device"], 5), q(["date"], 120), q(["query", "page"], 80)]);
      return json({ queries, pages, countries, devices, dates, qp, property: PROP });
    } catch (e) {
      const c = (e as { code?: number }).code;
      if (c === 403 || c === 401) return json({ needs_access: true, sa_email: sa.client_email, error: (e as Error).message });
      throw e;
    }
  } catch (e) { return json({ error: String((e as Error).message || e) }, 500); }
});
