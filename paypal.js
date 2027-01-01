/**
 * PayPal Orders v2 REST API integration (Direct In-Website PayPal + Debit/Credit Card Checkout)
 * Zero extra npm packages required — uses native Node.js fetch.
 *
 * Env vars:
 *   PAYPAL_CLIENT_ID        - From developer.paypal.com -> Apps & Credentials
 *   PAYPAL_CLIENT_SECRET    - From developer.paypal.com -> Apps & Credentials
 *   PAYPAL_MODE             - "sandbox" (for testing) or "live" (default: "live")
 *   PAYPAL_PRICE_USD        - Price per order in USD (default: "2.99")
 *   PAYPAL_CREDITS_PER_ORDER - Number of report credits granted per order (default: 1)
 */

function getMode() {
  return String(process.env.PAYPAL_MODE || "live").trim().toLowerCase() === "sandbox"
    ? "sandbox"
    : "live";
}

function getApiBase() {
  return getMode() === "sandbox"
    ? "https://api-m.sandbox.paypal.com"
    : "https://api-m.paypal.com";
}

export function isPayPalConfigured() {
  return Boolean(
    process.env.PAYPAL_CLIENT_ID?.trim() &&
    process.env.PAYPAL_CLIENT_SECRET?.trim()
  );
}

export function getPayPalPriceUsd() {
  const raw = Number.parseFloat(String(process.env.FORCE_PRICE_USD || "5.00"));
  return Number.isFinite(raw) && raw > 0 ? raw.toFixed(2) : "5.00";
}

export function getPayPalPriceLabel() {
  return `$${getPayPalPriceUsd()}`;
}

export function getPayPalCreditsPerOrder() {
  const n = Number(process.env.PAYPAL_CREDITS_PER_ORDER || process.env.LEMONSQUEEZY_CREDITS_PER_ORDER || 1);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

export function getCreditPacks() {
  const singlePrice = getPayPalPriceUsd();
  return [
    {
      id: "pack_1",
      credits: 1,
      priceUsd: singlePrice,
      priceLabel: `$${singlePrice}`,
      sarLabel: "19 ر.س",
      titleAr: "1 نقطة — 19 ر.س ($5)",
      titleEn: "1 Point — $5 (~19 SAR)",
      subAr: "تقرير شخصية A4 PDF أو توافق شخصين",
      subEn: "1 A4 PDF Profile or 1 Compatibility Guide",
      badgeAr: "",
      badgeEn: ""
    },
    {
      id: "pack_5",
      credits: 5,
      priceUsd: "13.00",
      priceLabel: "$13.00",
      sarLabel: "49 ر.س",
      titleAr: "5 نقاط — 49 ر.س (وفّر 48%)",
      titleEn: "5 Points — $13 (Save 48%)",
      subAr: "مثالية للعائلة والأصدقاء والشريك",
      subEn: "Great for partner, family & friends",
      badgeAr: "الأكثر طلباً",
      badgeEn: "Most Popular"
    },
    {
      id: "pack_12",
      credits: 12,
      priceUsd: "24.00",
      priceLabel: "$24.00",
      sarLabel: "89 ر.س",
      titleAr: "12 نقطة — 89 ر.س (وفّر 60%)",
      titleEn: "12 Points — $24 (Save 60%)",
      subAr: "للعائلة كاملة وفريق العمل — لا تنتهي صلاحيتها",
      subEn: "Whole family & team — never expires",
      badgeAr: "أفضل قيمة",
      badgeEn: "Best Value"
    }
  ];
}

export function resolveCreditPack(packId) {
  const packs = getCreditPacks();
  const clean = String(packId || "pack_1").trim().toLowerCase();
  return packs.find((p) => p.id === clean) || packs[0];
}

export function getPublicPayPalConfig() {
  return {
    enabled: isPayPalConfigured(),
    clientId: process.env.PAYPAL_CLIENT_ID?.trim() || "",
    mode: getMode(),
    currency: "USD",
    priceUsd: getPayPalPriceUsd(),
    priceLabel: getPayPalPriceLabel(),
    creditsPerOrder: getPayPalCreditsPerOrder(),
    packs: getCreditPacks()
  };
}

async function getAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID?.trim();
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    throw new Error("PayPal is not configured yet.");
  }

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch(`${getApiBase()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: "grant_type=client_credentials"
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || `PayPal OAuth failed (HTTP ${res.status})`);
  }
  return data.access_token;
}

export async function createPayPalOrder({ user, packId = "pack_1" }) {
  if (!user?.id) throw new Error("Sign in with Google first.");
  const accessToken = await getAccessToken();
  const pack = resolveCreditPack(packId);

  const res = await fetch(`${getApiBase()}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          custom_id: `${user.id}|${pack.id}`,
          description: `HotGraphic Universal Points (${pack.credits} Point${pack.credits > 1 ? "s" : ""})`,
          amount: {
            currency_code: "USD",
            value: pack.priceUsd
          }
        }
      ],
      application_context: {
        brand_name: "HotGraphic Character Profile",
        shipping_preference: "NO_SHIPPING",
        user_action: "PAY_NOW"
      }
    })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.id) {
    throw new Error(data.message || `PayPal order creation failed (HTTP ${res.status})`);
  }
  return { orderId: data.id, status: data.status, pack };
}

export async function capturePayPalOrder(orderId) {
  const cleanId = String(orderId || "").trim();
  if (!cleanId) throw new Error("Missing PayPal orderId.");
  const accessToken = await getAccessToken();

  const res = await fetch(`${getApiBase()}/v2/checkout/orders/${encodeURIComponent(cleanId)}/capture`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    }
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `PayPal capture failed (HTTP ${res.status})`);
  }

  const unit = data.purchase_units?.[0] || {};
  const capture = unit.payments?.captures?.[0] || {};
  const status = String(data.status || capture.status || "").toUpperCase();
  const amountUsd = Number.parseFloat(capture.amount?.value || unit.amount?.value || getPayPalPriceUsd()) || 0;
  const rawCustomId = String(capture.custom_id || unit.custom_id || "").trim();
  const [customUserId, customPackId] = rawCustomId.includes("|") ? rawCustomId.split("|") : [rawCustomId, "pack_1"];
  const pack = resolveCreditPack(customPackId);
  const payerEmail = String(data.payer?.email_address || "").trim();

  return {
    ok: status === "COMPLETED",
    status,
    orderId: String(data.id || cleanId),
    captureId: String(capture.id || ""),
    amountUsd,
    customId: customUserId,
    packId: pack.id,
    creditsToGrant: amountUsd >= Number.parseFloat(pack.priceUsd) - 0.02 ? pack.credits : 1,
    priceLabel: pack.priceLabel,
    payerEmail
  };
}
