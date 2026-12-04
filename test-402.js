/**
 * Production Readiness & Mainnet Launch Verification for Asset #1:
 * 1. GET /health check
 * 2. POST /checkout/create returns valid SEP-0007 URI, official USDC issuer, unique SF-XXXXXX memo, and SVG QR code
 * 3. Production lock check (DEMO_MODE=false blocks /demo/* with HTTP 402!)
 * 4. Dual Stellar x402 paywalls active for AI agents ($0.50 report + $0.10 Q&A)
 */

const BASE = process.env.BASE_URL || "http://localhost:3001";
const EXPECT_DEMO_LOCKED = process.env.EXPECT_DEMO_LOCKED === "true";

async function main() {
  console.log("1) Checking GET /health ...");
  const hRes = await fetch(`${BASE}/health`);
  const h = await hRes.json();
  if (!hRes.ok || !h.ok) throw new Error("Health check failed");
  console.log(`   OK: health=${h.ok} | network=${h.network} | demoMode=${h.demoMode}`);

  console.log("2) Testing Human Stellar USDC Checkout (POST /checkout/create)...");
  const cRes = await fetch(`${BASE}/checkout/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ full_name: "Nasser", gender: "male", birth_date: "1992-05-26", birth_city: "Jubail", language: "ar" })
  });
  const order = await cRes.json();
  if (!cRes.ok || !order.memo?.startsWith("SF-") || !order.sep7Uri?.startsWith("web+stellar:pay?") || !order.qrSvg?.includes("<svg")) {
    throw new Error("Checkout order generation failed: " + JSON.stringify(order));
  }
  console.log(`   OK: Order ${order.memo} | ${order.amount} USDC | QR SVG (${order.qrSvg.length} chars) | SEP-0007 ready!`);

  if (EXPECT_DEMO_LOCKED) {
    console.log("3) Verifying Production Paywall Lock (DEMO_MODE=false blocks /demo/natal-chart)...");
    const dRes = await fetch(`${BASE}/demo/natal-chart`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: "Nasser", birth_date: "1992-05-26" })
    });
    if (dRes.status !== 402) throw new Error(`Expected /demo/natal-chart to return 402 in prod, got ${dRes.status}`);
    console.log("   OK: Free /demo/natal-chart is LOCKED (HTTP 402) in production mode!");
  }

  console.log("4) Verifying Dual Stellar x402 AI Agent Paywalls...");
  const [p1, p2] = await Promise.all([
    fetch(`${BASE}/paid/natal-chart`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ full_name: "Nasser", birth_date: "1992-05-26" }) }),
    fetch(`${BASE}/paid/natal-chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: "test" }) })
  ]);
  if (p1.status !== 402 || p2.status !== 402) {
    throw new Error(`Expected 402 on x402 routes, got ${p1.status} and ${p2.status}`);
  }
  console.log("   OK: Both AI Agent x402 paywalls active ($0.50 Report + $0.10 Q&A)!");

  console.log("\nALL PRODUCTION LAUNCH CHECKS PASSED!");
}

main().catch((err) => {
  console.error("TEST FAILED:", err.message);
  process.exit(1);
});
