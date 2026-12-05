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
  const raw = Number.parseFloat(String(process.env.PAYPAL_PRICE_USD || "2.99"));
  return Number.isFinite(raw) && raw > 0 ? raw.toFixed(2) : "2.99";
}

export function getPayPalPriceLabel() {
  return process.env.CARD_PRICE_LABEL?.trim() || `$${getPayPalPriceUsd()}`;
}

export function getPayPalCreditsPerOrder() {
  const n = Number(process.env.PAYPAL_CREDITS_PER_ORDER || process.env.LEMONSQUEEZY_CREDITS_PER_ORDER || 1);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

export function getPublicPayPalConfig() {
  return {
    enabled: isPayPalConfigured(),
    clientId: process.env.PAYPAL_CLIENT_ID?.trim() || "",
    mode: getMode(),
    currency: "USD",
    priceUsd: getPayPalPriceUsd(),
    priceLabel: getPayPalPriceLabel(),
    creditsPerOrder: getPayPalCreditsPerOrder()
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

export async function createPayPalOrder({ user }) {
  if (!user?.id) throw new Error("Sign in with Google first.");
  const accessToken = await getAccessToken();
  const priceUsd = getPayPalPriceUsd();
  const credits = getPayPalCreditsPerOrder();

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
          custom_id: String(user.id),
          description: `HotGraphic Character Profile (${credits} Credit${credits > 1 ? "s" : ""})`,
          amount: {
            currency_code: "USD",
            value: priceUsd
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
  return { orderId: data.id, status: data.status };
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
  const customId = String(capture.custom_id || unit.custom_id || "").trim();
  const payerEmail = String(data.payer?.email_address || "").trim();

  return {
    ok: status === "COMPLETED",
    status,
    orderId: String(data.id || cleanId),
    captureId: String(capture.id || ""),
    amountUsd,
    customId,
    payerEmail
  };
}
