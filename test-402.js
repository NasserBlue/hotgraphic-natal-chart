/**
 * Upgrade 1 Verification:
 * 1. Zero pre-filled personal values in index.html (shaded placeholders only)
 * 2. Free launch mode works + tracks visits, profiles, and logs
 * 3. Private /admin stats & CSV logs reject unauthorized (401) and succeed with ADMIN_KEY
 * 4. Stellar x402 paywalls stay active (HTTP 402)
 */

import crypto from "crypto";

const BASE = process.env.BASE_URL || "http://localhost:3003";
const ADMIN_KEY = process.env.ADMIN_KEY || "test-secret-key";
const LS_SECRET = process.env.LEMONSQUEEZY_WEBHOOK_SECRET || "ls-test-secret";

async function main() {
  const html = await (await fetch(`${BASE}/`)).text();
  if (html.includes('value="Nasser"') || html.includes('value="1992-05-26"') || html.includes('value="Jubail')) {
    throw new Error("Pre-filled personal values still present in HTML!");
  }
  console.log("1) OK: Zero pre-filled personal values — shaded placeholders only!");

  await fetch(`${BASE}/api/track`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ referrer: "https://hotgraphicksa.com" })
  });

  const gen = await fetch(`${BASE}/demo/natal-chart`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ full_name: "Omar", gender: "male", birth_date: "1995-03-15", birth_city: "Riyadh", language: "ar" })
  });
  if (!gen.ok) throw new Error(`Free launch generation failed: ${gen.status}`);
  console.log("2) OK: Free launch mode generated Arabic profile cleanly!");

  const unauth = await fetch(`${BASE}/api/admin/stats`);
  if (unauth.status !== 401) throw new Error(`Expected 401 without ADMIN_KEY, got ${unauth.status}`);

  const stats = await (await fetch(`${BASE}/api/admin/stats`, { headers: { "x-admin-key": ADMIN_KEY } })).json();
  if (stats.totals.visits < 1 || stats.totals.profiles < 1) throw new Error("Analytics missed visit/profile!");
  console.log(`3) OK: /admin protected (401 without key) | visits=${stats.totals.visits}, unique=${stats.totals.uniqueVisitors}, profiles=${stats.totals.profiles}`);

  const csv = await (await fetch(`${BASE}/api/admin/logs.csv`, { headers: { "x-admin-key": ADMIN_KEY } })).text();
  if (!csv.includes("timestamp,type,mode") || !csv.includes("Omar")) throw new Error("CSV export failed!");
  console.log("4) OK: CSV log export verified!");

  const paid = await fetch(`${BASE}/paid/natal-chart`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ full_name: "Omar", birth_date: "1995-03-15" })
  });
  if (paid.status !== 402) throw new Error(`Expected 402 on x402 paid route, got ${paid.status}`);
  console.log("5) OK: Stellar x402 paywall active (HTTP 402)!");

  const authCfg = await (await fetch(`${BASE}/api/auth/config`)).json();
  const reports401 = await fetch(`${BASE}/api/reports`);
  if (typeof authCfg.enabled !== "boolean" || reports401.status !== 401) {
    throw new Error("Auth config or /api/reports protection failed!");
  }
  console.log(`6) OK: /api/auth/config (enabled=${authCfg.enabled}) & /api/reports protected (401 without token)!`);

  const cred = await (await fetch(`${BASE}/api/credits`)).json();
  if (typeof cred.credits !== "number" || typeof cred.cardPaymentsEnabled !== "boolean") {
    throw new Error("/api/credits check failed");
  }
  const lsAuth = await fetch(`${BASE}/api/lemonsqueezy/checkout`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
  if (lsAuth.status !== 401) throw new Error(`Expected 401 on unsigned Lemon Squeezy checkout, got ${lsAuth.status}`);

  const badSig = await fetch(`${BASE}/api/webhooks/lemonsqueezy`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Signature": "deadbeef" },
    body: JSON.stringify({ meta: { event_name: "order_created" } })
  });
  if (badSig.status !== 401) throw new Error(`Expected 401 on invalid webhook signature, got ${badSig.status}`);

  const webhookPayload = JSON.stringify({
    meta: { event_name: "order_created", custom_data: { user_id: "00000000-0000-0000-0000-000000000001", user_email: "buyer@example.com" } },
    data: { id: "LS-ORDER-999", attributes: { status: "paid", total_usd: 299 } }
  });
  const goodSig = crypto.createHmac("sha256", LS_SECRET).update(webhookPayload).digest("hex");
  const okHook = await fetch(`${BASE}/api/webhooks/lemonsqueezy`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Signature": goodSig },
    body: webhookPayload
  });
  if (!okHook.ok) throw new Error(`Valid HMAC webhook failed: ${okHook.status}`);
  console.log("7) OK: Lemon Squeezy checkout guard (401) + HMAC-SHA256 webhook verification (401 bad / 200 valid) passed!");

  const ppCfg = await (await fetch(`${BASE}/api/paypal/config`)).json();
  if (typeof ppCfg.enabled !== "boolean" || ppCfg.currency !== "USD") {
    throw new Error("/api/paypal/config check failed");
  }
  const ppCreate401 = await fetch(`${BASE}/api/paypal/create-order`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
  const ppCap401 = await fetch(`${BASE}/api/paypal/capture-order`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId: "TEST" }) });
  if (ppCreate401.status !== 401 || ppCap401.status !== 401) {
    throw new Error(`Expected 401 on unauthenticated PayPal routes, got ${ppCreate401.status}/${ppCap401.status}`);
  }
  console.log(`8) OK: Direct PayPal Checkout routes protected (401 without Google login) & /api/paypal/config (enabled=${ppCfg.enabled}, mode=${ppCfg.mode}) verified!`);

  console.log("\nALL UPGRADE 3 CHECKS PASSED!");
}

main().catch((err) => {
  console.error("TEST FAILED:", err.message);
  process.exit(1);
});
