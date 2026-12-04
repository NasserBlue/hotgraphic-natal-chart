/**
 * Human Stellar USDC Checkout & On-Chain Horizon Verifier (SEP-0007)
 *
 * Allows ANY human with a Stellar wallet (Lobstr, Freighter, Beans, Vibrant, Solar)
 * to scan a QR code or click a SEP-0007 link, pay exact USDC with a unique Memo,
 * and automatically unlock the full Character Profile + Advisor Q&A turns in ~5 seconds.
 */

import crypto from "crypto";
import QRCode from "qrcode";

// Official Circle USDC issuers (verified from Stellar Developer Docs)
export const USDC_ISSUER_MAINNET = "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN";
export const USDC_ISSUER_TESTNET = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";

export const HORIZON_MAINNET = "https://horizon.stellar.org";
export const HORIZON_TESTNET = "https://horizon-testnet.stellar.org";

const orders = new Map();       // memo -> order record
const redeemedTxHashes = new Set(); // prevents replaying one payment twice

export function getNetworkConfig(networkId) {
  const isMainnet = networkId === "stellar:pubnet";
  return {
    isMainnet,
    networkLabel: isMainnet ? "Stellar Mainnet (Real USDC)" : "Stellar Testnet (Test USDC)",
    horizonUrl: isMainnet ? HORIZON_MAINNET : HORIZON_TESTNET,
    usdcIssuer: isMainnet ? USDC_ISSUER_MAINNET : USDC_ISSUER_TESTNET
  };
}

export function parseUsdPrice(priceStr) {
  const num = Number(String(priceStr || "0.50").replace(/[^0-9.]/g, ""));
  return Number.isFinite(num) && num > 0 ? num.toFixed(2) : "0.50";
}

export async function createCheckoutOrder({ payTo, amountUsd, networkId, payload }) {
  if (!payTo) throw new Error("STELLAR_RECIPIENT is not configured in .env");
  const cfg = getNetworkConfig(networkId);
  const amount = parseUsdPrice(amountUsd);
  const memo = `SF-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  // Official SEP-0007 Stellar payment URI (opens Lobstr / Freighter / Beans automatically)
  const sep7Uri = `web+stellar:pay?destination=${encodeURIComponent(payTo)}&amount=${encodeURIComponent(amount)}&asset_code=USDC&asset_issuer=${encodeURIComponent(cfg.usdcIssuer)}&memo=${encodeURIComponent(memo)}&memo_type=MEMO_TEXT`;

  const qrSvg = await QRCode.toString(sep7Uri, {
    type: "svg",
    margin: 1,
    width: 220,
    color: { dark: "#0f172a", light: "#ffffff" }
  });

  const order = {
    memo,
    payTo,
    amount: Number(amount),
    amountStr: amount,
    networkId,
    usdcIssuer: cfg.usdcIssuer,
    horizonUrl: cfg.horizonUrl,
    sep7Uri,
    qrSvg,
    payload,
    status: "pending",
    txHash: null,
    chatCredits: 0,
    createdAt: Date.now()
  };

  orders.set(memo, order);
  return {
    memo,
    payTo,
    amount: amount,
    assetCode: "USDC",
    assetIssuer: cfg.usdcIssuer,
    network: cfg.networkLabel,
    sep7Uri,
    qrSvg
  };
}

export function getOrder(memo) {
  return orders.get(String(memo || "").trim().toUpperCase()) || null;
}

export function consumeChatCredit(memo) {
  const order = getOrder(memo);
  if (!order || order.status !== "paid" || order.chatCredits <= 0) return false;
  order.chatCredits -= 1;
  return true;
}

/**
 * Queries Stellar Horizon directly to verify a real on-chain USDC payment
 * matching the order's exact destination, official USDC issuer, minimum amount, and memo.
 */
export async function verifyCheckoutOrder(memo) {
  const order = getOrder(memo);
  if (!order) throw new Error("Order not found or expired.");
  if (order.status === "paid") {
    return { paid: true, txHash: order.txHash, chatCredits: order.chatCredits, order };
  }

  // Fetch recent transactions to the recipient wallet from Stellar Horizon
  const txUrl = `${order.horizonUrl}/accounts/${order.payTo}/transactions?order=desc&limit=20`;
  const txRes = await fetch(txUrl);
  if (!txRes.ok) {
    if (txRes.status === 404) {
      throw new Error("Recipient Stellar account is not yet funded on this network.");
    }
    throw new Error(`Horizon lookup failed (HTTP ${txRes.status})`);
  }
  const txData = await txRes.json();
  const records = txData?._embedded?.records || [];

  for (const tx of records) {
    if (!tx.successful) continue;
    if (String(tx.memo || "").trim().toUpperCase() !== order.memo) continue;
    if (redeemedTxHashes.has(tx.hash)) continue;

    // Confirm the transaction contains a real USDC payment >= order.amount from the official issuer
    const opsUrl = `${order.horizonUrl}/transactions/${tx.hash}/operations?limit=20`;
    const opsRes = await fetch(opsUrl);
    if (!opsRes.ok) continue;
    const opsData = await opsRes.json();
    const ops = opsData?._embedded?.records || [];

    const matchedPayment = ops.find((op) => {
      const isPay = op.type === "payment" || op.type === "path_payment_strict_receive" || op.type === "path_payment_strict_send";
      if (!isPay) return false;
      const toMatch = op.to === order.payTo;
      const assetMatch = op.asset_code === "USDC" && op.asset_issuer === order.usdcIssuer;
      const amt = Number(op.amount || 0);
      return toMatch && assetMatch && amt + 1e-7 >= order.amount;
    });

    if (matchedPayment) {
      redeemedTxHashes.add(tx.hash);
      order.status = "paid";
      order.txHash = tx.hash;
      order.chatCredits = 5; // Include 5 follow-up advisor questions with every paid profile!
      return { paid: true, txHash: tx.hash, chatCredits: order.chatCredits, order };
    }
  }

  return { paid: false, status: "pending" };
}
