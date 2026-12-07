/**
 * Dual-Mode Analytics, History & Logs Store:
 * - Permanent Cloud Mode: writes & reads from Supabase PostgreSQL (`usage_logs` + `saved_reports`) when configured.
 * - Local Fallback Mode: stores in `data/analytics.json` when Supabase keys are not yet configured.
 */

import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { isSupabaseConfigured, supabaseAdmin } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
const STORE_PATH = path.join(DATA_DIR, "analytics.json");
const MAX_LOGS = 1000;

function defaultStore() {
  return {
    startedAt: new Date().toISOString(),
    totals: { visits: 0, profiles: 0, chatQuestions: 0, checkoutsCreated: 0, paidOrders: 0, revenueUsd: 0 },
    uniqueVisitors: [],
    byMode: { free: 0, vip: 0, "stellar-qr": 0, x402: 0 },
    byLanguage: { ar: 0, en: 0 },
    bySign: {},
    logs: []
  };
}

function loadStore() {
  try {
    if (fs.existsSync(STORE_PATH)) {
      return { ...defaultStore(), ...JSON.parse(fs.readFileSync(STORE_PATH, "utf8")) };
    }
  } catch { /* ignore */ }
  return defaultStore();
}

let store = loadStore();

function persistLocal() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
  } catch { /* non-fatal */ }
}

function hashVisitor(req) {
  const ip = String(req?.headers?.["x-forwarded-for"] || req?.socket?.remoteAddress || "unknown").split(",")[0].trim();
  const ua = String(req?.headers?.["user-agent"] || "").slice(0, 80);
  return crypto.createHash("sha256").update(`${ip}|${ua}`).digest("hex").slice(0, 12);
}

function writeCloudLog(row) {
  if (!isSupabaseConfigured || !supabaseAdmin) return;
  supabaseAdmin
    .from("usage_logs")
    .insert(row)
    .then(({ error }) => {
      if (error) console.warn("Supabase usage_logs insert error:", error.message);
    })
    .catch(() => {});
}

function pushLocalLog(entry) {
  store.logs.unshift({ id: crypto.randomBytes(4).toString("hex"), at: new Date().toISOString(), ...entry });
  if (store.logs.length > MAX_LOGS) store.logs.length = MAX_LOGS;
  persistLocal();
}

export function trackVisit(req, referrer = "", user = null) {
  const host = String(req?.headers?.host || "").toLowerCase();
  // In production, ignore Render preview subdomain pings — only count chart.hotgraphicksa.com (allow localhost for local dev)
  if (host && host.includes("onrender.com")) return;

  const visitor = hashVisitor(req);
  const rawRef = String(referrer || "").trim();
  const cleanRef =
    !rawRef || rawRef.includes("chart.hotgraphicksa.com")
      ? "Direct (chart.hotgraphicksa.com)"
      : `From: ${rawRef.slice(0, 110)}`;
  store.totals.visits += 1;
  if (!store.uniqueVisitors.includes(visitor)) {
    store.uniqueVisitors.push(visitor);
    if (store.uniqueVisitors.length > 50000) store.uniqueVisitors.shift();
  }
  pushLocalLog({ type: "visit", visitor, userEmail: user?.email || "", referrer: cleanRef });
  writeCloudLog({
    event_type: "visit",
    visitor_id: visitor,
    user_id: user?.id || null,
    user_email: user?.email || "",
    details: cleanRef
  });
}

export async function resetAnalyticsLogs() {
  store = defaultStore();
  persistLocal();
  if (isSupabaseConfigured && supabaseAdmin) {
    const { error } = await supabaseAdmin
      .from("usage_logs")
      .delete()
      .gte("created_at", "1970-01-01T00:00:00Z");
    if (error) throw new Error(error.message);
  }
  return { ok: true };
}

export function trackProfile(req, { mode, report, revenueUsd = 0, user = null }) {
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

  pushLocalLog({
    type: "profile",
    visitor,
    mode,
    userEmail: user?.email || "",
    name: report?.subject?.name || "",
    gender: report?.gender || "",
    city: report?.subject?.city || "",
    language: lang,
    sunSign: sun?.signKey || "",
    moonSign: moon?.signKey || "",
    revenueUsd
  });

  writeCloudLog({
    event_type: "profile",
    mode,
    visitor_id: visitor,
    user_id: user?.id || null,
    user_email: user?.email || "",
    person_name: report?.subject?.name || "",
    gender: report?.gender || "",
    city: report?.subject?.city || "",
    language: lang,
    sun_sign: sun?.signKey || "",
    moon_sign: moon?.signKey || "",
    revenue_usd: revenueUsd
  });
}

export function trackChat(req, { mode, report, question, aiLive, revenueUsd = 0, user = null }) {
  const visitor = hashVisitor(req);
  const preview = String(question || "").slice(0, 120);
  store.totals.chatQuestions += 1;
  if (revenueUsd > 0) {
    store.totals.revenueUsd = Number((store.totals.revenueUsd + revenueUsd).toFixed(2));
  }
  pushLocalLog({
    type: "chat",
    visitor,
    mode,
    userEmail: user?.email || "",
    name: report?.subject?.name || "",
    language: report?.language || "",
    aiLive: Boolean(aiLive),
    questionPreview: preview,
    revenueUsd
  });

  writeCloudLog({
    event_type: "chat",
    mode,
    visitor_id: visitor,
    user_id: user?.id || null,
    user_email: user?.email || "",
    person_name: report?.subject?.name || "",
    language: report?.language || "",
    revenue_usd: revenueUsd,
    details: preview
  });
}

export function trackCheckoutCreated(req, { memo, amount, user = null }) {
  const visitor = hashVisitor(req);
  store.totals.checkoutsCreated += 1;
  pushLocalLog({ type: "checkout_created", visitor, userEmail: user?.email || "", memo, amountUsd: Number(amount || 0) });
  writeCloudLog({
    event_type: "checkout_created",
    visitor_id: visitor,
    user_id: user?.id || null,
    user_email: user?.email || "",
    revenue_usd: 0,
    details: `${memo} ($${amount})`
  });
}

export function trackCardPayment({ provider = "lemonsqueezy", orderId, userId, userEmail, amountUsd, creditsGranted }) {
  store.totals.paidOrders += 1;
  store.totals.revenueUsd = Number((store.totals.revenueUsd + Number(amountUsd || 0)).toFixed(2));
  pushLocalLog({
    type: "payment",
    mode: provider,
    userEmail: userEmail || "",
    revenueUsd: Number(amountUsd || 0),
    details: `Order ${orderId} (+${creditsGranted} credit)`
  });
  writeCloudLog({
    event_type: "payment",
    mode: provider,
    user_id: userId || null,
    user_email: userEmail || "",
    revenue_usd: Number(amountUsd || 0),
    details: `Order ${orderId} (+${creditsGranted} credit)`
  });
}

function resolveRangeSince(range = "all") {
  const now = new Date();
  const r = String(range || "all").toLowerCase();
  if (r === "today") {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }
  if (r === "week") {
    const d = new Date(now);
    const day = d.getDay(); // 0=Sun
    d.setDate(d.getDate() - day);
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }
  if (r === "7d") return new Date(now.getTime() - 7 * 86400000).toISOString();
  if (r === "month") {
    const d = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    return d.toISOString();
  }
  if (r === "28d") return new Date(now.getTime() - 28 * 86400000).toISOString();
  if (r === "90d") return new Date(now.getTime() - 90 * 86400000).toISOString();
  return null;
}

export async function getAnalyticsSummary(range = "all") {
  const sinceIso = resolveRangeSince(range);
  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      let logsQ = supabaseAdmin.from("usage_logs").select("*").order("created_at", { ascending: false }).limit(5000);
      let savedQ = supabaseAdmin.from("saved_reports").select("*", { count: "exact", head: true });
      if (sinceIso) {
        logsQ = logsQ.gte("created_at", sinceIso);
        savedQ = savedQ.gte("created_at", sinceIso);
      }
      const [{ data: logs, error }, { count: savedCount }] = await Promise.all([logsQ, savedQ]);

      if (!error && Array.isArray(logs)) {
        const visitors = new Set();
        const emails = new Set();
        const byMode = { free: 0, vip: 0, "stellar-qr": 0, x402: 0 };
        const byLanguage = { ar: 0, en: 0 };
        const bySign = {};
        let visits = 0, profiles = 0, chatQuestions = 0, paidOrders = 0, revenueUsd = 0;

        for (const r of logs) {
          if (r.visitor_id) visitors.add(r.visitor_id);
          if (r.user_email) emails.add(r.user_email);
          const rev = Number(r.revenue_usd || 0);
          revenueUsd += rev;

          if (r.event_type === "visit") visits += 1;
          else if (r.event_type === "payment") {
            if (rev > 0) paidOrders += 1;
          } else if (r.event_type === "profile") {
            profiles += 1;
            if (r.mode) byMode[r.mode] = (byMode[r.mode] || 0) + 1;
            if (r.language === "ar" || r.language === "en") byLanguage[r.language] += 1;
            if (r.sun_sign) bySign[r.sun_sign] = (bySign[r.sun_sign] || 0) + 1;
            if (rev > 0) paidOrders += 1;
          } else if (r.event_type === "chat") {
            chatQuestions += 1;
          }
        }

        const topSigns = Object.entries(bySign).sort((a, b) => b[1] - a[1]).map(([sign, count]) => ({ sign, count }));

        return {
          storage: "supabase-cloud",
          range: String(range || "all"),
          startedAt: logs[logs.length - 1]?.created_at || store.startedAt,
          totals: {
            visits,
            uniqueVisitors: visitors.size,
            registeredUsers: emails.size,
            savedReports: savedCount || 0,
            profiles,
            chatQuestions,
            paidOrders,
            revenueUsd: Number(revenueUsd.toFixed(2))
          },
          byMode,
          byLanguage,
          topSigns,
          recentLogs: logs.slice(0, 200).map((r) => ({
            at: r.created_at,
            type: r.event_type,
            mode: r.mode,
            visitor: r.visitor_id,
            userEmail: r.user_email,
            name: r.person_name,
            gender: r.gender,
            city: r.city,
            language: r.language,
            sunSign: r.sun_sign,
            moonSign: r.moon_sign,
            revenueUsd: Number(r.revenue_usd || 0),
            details: r.details
          }))
        };
      }
    } catch (err) {
      console.warn("Supabase stats query failed, falling back to local:", err.message);
    }
  }

  const filteredLocal = sinceIso
    ? store.logs.filter((l) => l.at && l.at >= sinceIso)
    : store.logs;
  const visitors = new Set();
  const byMode = { free: 0, vip: 0, "stellar-qr": 0, x402: 0 };
  const byLanguage = { ar: 0, en: 0 };
  const bySign = {};
  let visits = 0, profiles = 0, chatQuestions = 0, paidOrders = 0, revenueUsd = 0;
  for (const l of filteredLocal) {
    if (l.visitor) visitors.add(l.visitor);
    const rev = Number(l.revenueUsd || 0);
    revenueUsd += rev;
    if (l.type === "visit") visits += 1;
    else if (l.type === "payment" && rev > 0) paidOrders += 1;
    else if (l.type === "profile") {
      profiles += 1;
      if (l.mode) byMode[l.mode] = (byMode[l.mode] || 0) + 1;
      if (l.language === "ar" || l.language === "en") byLanguage[l.language] += 1;
      if (l.sunSign) bySign[l.sunSign] = (bySign[l.sunSign] || 0) + 1;
      if (rev > 0) paidOrders += 1;
    } else if (l.type === "chat") chatQuestions += 1;
  }
  const topSigns = Object.entries(bySign).sort((a, b) => b[1] - a[1]).map(([sign, count]) => ({ sign, count }));
  return {
    storage: "local-file",
    range: String(range || "all"),
    startedAt: store.startedAt,
    totals: {
      visits,
      uniqueVisitors: visitors.size,
      registeredUsers: 0,
      savedReports: 0,
      profiles,
      chatQuestions,
      paidOrders,
      revenueUsd: Number(revenueUsd.toFixed(2))
    },
    byMode,
    byLanguage,
    topSigns,
    recentLogs: filteredLocal.slice(0, 200)
  };
}

export async function getLogsCsv(range = "all") {
  const summary = await getAnalyticsSummary(range);
  const headers = ["timestamp", "type", "mode", "visitor_id", "user_email", "name", "gender", "city", "language", "sun_sign", "moon_sign", "revenue_usd", "details"];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = (summary.recentLogs || []).map((l) => [
    l.at, l.type, l.mode || "", l.visitor || "", l.userEmail || "", l.name || "", l.gender || "",
    l.city || "", l.language || "", l.sunSign || "", l.moonSign || "",
    l.revenueUsd || 0, l.details || l.questionPreview || l.memo || l.referrer || ""
  ].map(esc).join(","));
  return [headers.join(","), ...rows].join("\n");
}
