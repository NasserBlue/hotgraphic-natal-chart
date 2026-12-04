/**
 * Upgrade 1 Verification:
 * 1. Zero pre-filled personal values in index.html (shaded placeholders only)
 * 2. Free launch mode works + tracks visits, profiles, and logs
 * 3. Private /admin stats & CSV logs reject unauthorized (401) and succeed with ADMIN_KEY
 * 4. Stellar x402 paywalls stay active (HTTP 402)
 */

const BASE = process.env.BASE_URL || "http://localhost:3003";
const ADMIN_KEY = process.env.ADMIN_KEY || "test-secret-key";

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

  console.log("\nALL UPGRADE 2 CHECKS PASSED!");
}

main().catch((err) => {
  console.error("TEST FAILED:", err.message);
  process.exit(1);
});
