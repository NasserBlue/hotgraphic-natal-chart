/**
 * Lightweight Persistent Analytics, History & Logs Store
 * Records page visits, generated character profiles, AI Advisor questions, and payment events.
 * Designed cleanly so Upgrade 2 (Supabase) can plug straight in for permanent cloud persistence.
 */

import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
const STORE_PATH = path.join(DATA_DIR, "analytics.json");
const MAX_LOGS = 1000;

function defaultStore() {
  return {
    startedAt: new Date().toISOString(),
    totals: {
      visits: 0,
      profiles: 0,
      chatQuestions: 0,
      checkoutsCreated: 0,
      paidOrders: 0,
      revenueUsd: 0
    },
    uniqueVisitors: [], // hashed IPs (privacy-friendly)
    byMode: { free: 0, vip: 0, "stellar-qr": 0, x402: 0 },
    byLanguage: { ar: 0, en: 0 },
    bySign: {},
    logs: [] // newest first
  };
}

function loadStore() {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
      return { ...defaultStore(), ...parsed };
    }
  } catch {
    // Corrupted file -> start fresh
  }
  return defaultStore();
}

let store = loadStore();

function persist() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // Non-fatal on read-only filesystems
  }
}

function hashVisitor(req) {
  const ip = String(req?.headers?.["x-forwarded-for"] || req?.socket?.remoteAddress || "unknown").split(",")[0].trim();
  const ua = String(req?.headers?.["user-agent"] || "").slice(0, 80);
  return crypto.createHash("sha256").update(`${ip}|${ua}`).digest("hex").slice(0, 12);
}

function pushLog(entry) {
  store.logs.unshift({
    id: crypto.randomBytes(4).toString("hex"),
    at: new Date().toISOString(),
    ...entry
  });
  if (store.logs.length > MAX_LOGS) store.logs.length = MAX_LOGS;
  persist();
}

export function trackVisit(req, referrer = "") {
  const visitor = hashVisitor(req);
  store.totals.visits += 1;
  if (!store.uniqueVisitors.includes(visitor)) {
    store.uniqueVisitors.push(visitor);
    if (store.uniqueVisitors.length > 50000) store.uniqueVisitors.shift();
  }
  pushLog({ type: "visit", visitor, referrer: String(referrer || "").slice(0, 120) });
}

export function trackProfile(req, { mode, report, revenueUsd = 0 }) {
  const visitor = hashVisitor(req);
  if (!store.uniqueVisitors.includes(visitor)) store.uniqueVisitors.push(visitor);

  store.totals.profiles += 1;
  store.byMode[mode] = (store.byMode[mode] || 0) + 1;
  const lang = report?.language === "ar" ? "ar" : "en";
  store.byLanguage[lang] = (store.byLanguage[lang] || 0) + 1;

  const sun = (report?.planets || []).find((p) => p.planetKey === "Sun");
  const moon = (report?.planets || []).find((p) => p.planetKey === "Moon");
  if (sun?.signKey) store.bySign[sun.signKey] = (store.bySign[sun.signKey] || 0) + 1;

  if (revenueUsd > 0) {
    store.totals.paidOrders += 1;
    store.totals.revenueUsd = Number((store.totals.revenueUsd + revenueUsd).toFixed(2));
  }

  pushLog({
    type: "profile",
    visitor,
    mode,
    name: report?.subject?.name || "",
    gender: report?.gender || "",
    city: report?.subject?.city || "",
    language: lang,
    sunSign: sun?.signKey || "",
    moonSign: moon?.signKey || "",
    revenueUsd
  });
}

export function trackChat(req, { mode, report, question, aiLive, revenueUsd = 0 }) {
  const visitor = hashVisitor(req);
  store.totals.chatQuestions += 1;
  if (revenueUsd > 0) {
    store.totals.revenueUsd = Number((store.totals.revenueUsd + revenueUsd).toFixed(2));
  }
  pushLog({
    type: "chat",
    visitor,
    mode,
    name: report?.subject?.name || "",
    language: report?.language || "",
    aiLive: Boolean(aiLive),
    questionPreview: String(question || "").slice(0, 100),
    revenueUsd
  });
}

export function trackCheckoutCreated(req, { memo, amount }) {
  store.totals.checkoutsCreated += 1;
  pushLog({
    type: "checkout_created",
    visitor: hashVisitor(req),
    memo,
    amountUsd: Number(amount || 0)
  });
}

export function getAnalyticsSummary() {
  const topSigns = Object.entries(store.bySign)
    .sort((a, b) => b[1] - a[1])
    .map(([sign, count]) => ({ sign, count }));

  return {
    startedAt: store.startedAt,
    totals: {
      ...store.totals,
      uniqueVisitors: store.uniqueVisitors.length
    },
    byMode: store.byMode,
    byLanguage: store.byLanguage,
    topSigns,
    recentLogs: store.logs.slice(0, 200)
  };
}

export function getLogsCsv() {
  const headers = ["timestamp", "type", "mode", "visitor_id", "name", "gender", "city", "language", "sun_sign", "moon_sign", "revenue_usd", "details"];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = store.logs.map((l) => [
    l.at, l.type, l.mode || "", l.visitor || "", l.name || "", l.gender || "",
    l.city || "", l.language || "", l.sunSign || "", l.moonSign || "",
    l.revenueUsd || 0, l.questionPreview || l.memo || l.referrer || ""
  ].map(esc).join(","));
  return [headers.join(","), ...rows].join("\n");
}
