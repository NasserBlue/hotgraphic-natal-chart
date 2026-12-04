/**
 * Lemon Squeezy Global Card / Apple Pay / Google Pay Integration
 * - Creates hosted checkout URLs tied to a signed-in user's Google account (user_id + email).
 * - Verifies incoming Lemon Squeezy webhooks with timing-safe HMAC-SHA256 (`X-Signature`).
 */

import crypto from "crypto";

const LS_API_KEY = () => String(process.env.LEMONSQUEEZY_API_KEY || "").trim();
const LS_STORE_ID = () => String(process.env.LEMONSQUEEZY_STORE_ID || "").trim();
const LS_VARIANT_ID = () => String(process.env.LEMONSQUEEZY_VARIANT_ID || "").trim();
const LS_WEBHOOK_SECRET = () => String(process.env.LEMONSQUEEZY_WEBHOOK_SECRET || "").trim();

export function isLemonSqueezyConfigured() {
  return Boolean(LS_API_KEY() && LS_STORE_ID() && LS_VARIANT_ID());
}

export function getCreditsPerOrder() {
  const n = Number(process.env.LEMONSQUEEZY_CREDITS_PER_ORDER || 1);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}

export function getCardPriceLabel() {
  return String(process.env.CARD_PRICE_LABEL || "$2.99").trim();
}

export async function createLemonSqueezyCheckout({ user, redirectUrl }) {
  if (!isLemonSqueezyConfigured()) {
    throw new Error("Lemon Squeezy is not configured yet (set LEMONSQUEEZY_API_KEY, LEMONSQUEEZY_STORE_ID, LEMONSQUEEZY_VARIANT_ID).");
  }
  if (!user?.id) {
    throw new Error("Please sign in with Google first so your purchased report credits are saved to your account.");
  }

  const body = {
    data: {
      type: "checkouts",
      attributes: {
        checkout_data: {
          email: user.email || undefined,
          custom: {
            user_id: String(user.id),
            user_email: String(user.email || "")
          }
        },
        product_options: {
          redirect_url: redirectUrl || "https://chart.hotgraphicksa.com?paid=1",
          receipt_button_text: "Return to Character Profile",
          receipt_thank_you_note: "Your Character Profile credit is ready! Return to generate and save your report."
        }
      },
      relationships: {
        store: { data: { type: "stores", id: LS_STORE_ID() } },
        variant: { data: { type: "variants", id: LS_VARIANT_ID() } }
      }
    }
  };

  const res = await fetch("https://api.lemonsqueezy.com/v1/checkouts", {
    method: "POST",
    headers: {
      Accept: "application/vnd.api+json",
      "Content-Type": "application/vnd.api+json",
      Authorization: `Bearer ${LS_API_KEY()}`
    },
    body: JSON.stringify(body)
  });

  const data = await res.json();
  if (!res.ok) {
    const detail = data?.errors?.[0]?.detail || `HTTP ${res.status}`;
    throw new Error(`Lemon Squeezy checkout error: ${detail}`);
  }

  const url = data?.data?.attributes?.url;
  if (!url) throw new Error("Lemon Squeezy did not return a checkout URL.");
  return { checkoutUrl: url };
}

/**
 * Verifies Lemon Squeezy webhook HMAC-SHA256 signature (`X-Signature` header) using constant-time comparison.
 */
export function verifyLemonSqueezySignature(rawBodyBuffer, signatureHex) {
  const secret = LS_WEBHOOK_SECRET();
  if (!secret || !signatureHex || !rawBodyBuffer) return false;
  try {
    const expected = crypto.createHmac("sha256", secret).update(rawBodyBuffer).digest("hex");
    const a = Buffer.from(expected, "utf8");
    const b = Buffer.from(String(signatureHex).trim(), "utf8");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function parseOrderCreatedWebhook(payload) {
  const eventName = payload?.meta?.event_name;
  const custom = payload?.meta?.custom_data || {};
  const attrs = payload?.data?.attributes || {};
  const orderId = String(payload?.data?.id || "");
  const status = String(attrs.status || "");
  // Lemon Squeezy total is in cents (e.g., 299 -> 2.99 USD)
  const totalUsd = Number((Number(attrs.total_usd ?? attrs.total ?? 0) / 100).toFixed(2));

  return {
    eventName,
    orderId,
    status,
    userId: String(custom.user_id || "").trim(),
    userEmail: String(custom.user_email || attrs.user_email || "").trim(),
    totalUsd
  };
}
