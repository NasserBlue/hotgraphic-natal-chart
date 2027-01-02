/**
 * Optional Supabase Cloud Persistence & JWT Auth Helper
 * - When SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are configured, stores saved reports & analytics in PostgreSQL forever.
 * - When unset, degrades cleanly without breaking local or Render startup.
 */

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = String(process.env.SUPABASE_URL || "").trim();
const SUPABASE_ANON_KEY = String(process.env.SUPABASE_ANON_KEY || "").trim();
const SUPABASE_SERVICE_ROLE_KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
export const isGoogleAuthConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabaseAdmin = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false }
    })
  : null;

export function getPublicSupabaseConfig() {
  return {
    enabled: isGoogleAuthConfigured,
    url: isGoogleAuthConfigured ? SUPABASE_URL : "",
    anonKey: isGoogleAuthConfigured ? SUPABASE_ANON_KEY : ""
  };
}

/**
 * Verifies a user's Supabase access token from Authorization: Bearer <token>.
 * Returns { id, email } or null if unauthenticated / invalid.
 */
export async function getUserFromRequest(req) {
  if (!supabaseAdmin) return null;
  const auth = String(req.headers?.authorization || "");
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  try {
    const { data, error } = await supabaseAdmin.auth.getUser(match[1].trim());
    if (error || !data?.user) return null;
    return {
      id: data.user.id,
      email: data.user.email || ""
    };
  } catch {
    return null;
  }
}

export async function saveUserReport(user, report) {
  if (!supabaseAdmin || !user?.id || !report) return null;
  const sun = (report.planets || []).find((p) => p.planetKey === "Sun");
  const moon = (report.planets || []).find((p) => p.planetKey === "Moon");

  // Store lightweight report payload (SVGs regenerate or keep full JSON for instant reopen)
  const { data, error } = await supabaseAdmin
    .from("saved_reports")
    .insert({
      user_id: user.id,
      user_email: user.email || "",
      person_name: report.subject?.name || "Unnamed",
      gender: report.gender || "male",
      birth_date: report.subject?.birthDate || "",
      birth_city: report.subject?.city || "",
      language: report.language || "ar",
      sun_sign: sun?.sign || sun?.signKey || "",
      moon_sign: moon?.sign || moon?.signKey || "",
      report_json: report
    })
    .select("id, person_name, gender, birth_date, birth_city, language, sun_sign, moon_sign, created_at")
    .single();

  if (error) {
    console.warn("Supabase saveUserReport error:", error.message);
    return null;
  }
  return data;
}

export async function listUserReports(userId) {
  if (!supabaseAdmin || !userId) return [];
  const { data, error } = await supabaseAdmin
    .from("saved_reports")
    .select("id, person_name, gender, birth_date, birth_city, language, sun_sign, moon_sign, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.warn("Supabase listUserReports error:", error.message);
    return [];
  }
  return data || [];
}

export async function getUserReportById(userId, reportId) {
  if (!supabaseAdmin || !userId || !reportId) return null;
  const { data, error } = await supabaseAdmin
    .from("saved_reports")
    .select("id, report_json, created_at")
    .eq("id", reportId)
    .eq("user_id", userId)
    .single();

  if (error || !data) return null;
  return data;
}

export async function deleteUserReport(userId, reportId) {
  if (!supabaseAdmin || !userId || !reportId) return false;
  const { error } = await supabaseAdmin
    .from("saved_reports")
    .delete()
    .eq("id", reportId)
    .eq("user_id", userId);
  return !error;
}

// --- Permanent User Credits & Card Payment Orders (Upgrade 3 + Asset #2 Free Match Trial) ---

const FREE_SIGNUP_CREDITS = () => {
  const n = Number(process.env.FREE_SIGNUP_CREDITS ?? 2);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 2;
};

const FREE_MATCH_CREDITS = () => {
  const n = Number(process.env.FREE_MATCH_CREDITS ?? 1);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 1;
};

function parseBalanceRow(data) {
  const isVip = Boolean(data?.is_vip);
  const trialUntil = data?.trial_until || null;
  const trialActive = Boolean(trialUntil && new Date(trialUntil).getTime() > Date.now());
  return {
    credits: Number(data?.credits || 0),
    matchCredits: Number(data?.match_credits ?? 0),
    isVip,
    trialUntil: trialActive ? trialUntil : null,
    hasUnlimited: isVip || trialActive
  };
}

export async function getUserBalances(user) {
  if (!supabaseAdmin || !user?.id) return { credits: 0, matchCredits: 0, isVip: false, trialUntil: null, hasUnlimited: false };
  const { data, error } = await supabaseAdmin
    .from("user_credits")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.warn("getUserBalances error:", error.message);
    return { credits: 0, matchCredits: 0, isVip: false, trialUntil: null, hasUnlimited: false };
  }

  if (!data) {
    const initial = FREE_SIGNUP_CREDITS();
    const initialMatch = FREE_MATCH_CREDITS();
    const ins = await supabaseAdmin.from("user_credits").insert({
      user_id: user.id,
      user_email: user.email || "",
      credits: initial,
      match_credits: initialMatch
    });
    if (ins.error) {
      await supabaseAdmin.from("user_credits").insert({
        user_id: user.id,
        user_email: user.email || "",
        credits: initial
      });
      return { credits: initial, matchCredits: 0, isVip: false, trialUntil: null, hasUnlimited: false };
    }
    return { credits: initial, matchCredits: initialMatch, isVip: false, trialUntil: null, hasUnlimited: false };
  }
  return parseBalanceRow(data);
}

export async function getUserCredits(user) {
  const b = await getUserBalances(user);
  return b.credits;
}

export async function grantUserCredits({ userId, userEmail = "", amount = 1 }) {
  if (!supabaseAdmin || !userId || amount <= 0) return null;
  const current = await getUserBalances({ id: userId, email: userEmail });
  const next = current.credits + amount;
  const { error } = await supabaseAdmin
    .from("user_credits")
    .upsert({
      user_id: userId,
      user_email: userEmail,
      credits: next,
      match_credits: current.matchCredits,
      updated_at: new Date().toISOString()
    });
  if (error) {
    console.warn("grantUserCredits error:", error.message);
    return null;
  }
  return next;
}

export async function consumeUserCredit(user) {
  if (!supabaseAdmin || !user?.id) return { ok: false, remaining: 0 };
  const b = await getUserBalances(user);
  if (b.hasUnlimited) {
    return { ok: true, used: "vip", remaining: b.credits };
  }
  if (b.credits <= 0) return { ok: false, remaining: 0 };
  const next = b.credits - 1;
  const { error } = await supabaseAdmin
    .from("user_credits")
    .update({ credits: next, updated_at: new Date().toISOString() })
    .eq("user_id", user.id);
  if (error) return { ok: false, remaining: b.credits };
  return { ok: true, remaining: next };
}

export async function consumeMatchCredit(user) {
  if (!supabaseAdmin || !user?.id) return { ok: false, credits: 0, matchCredits: 0 };
  const b = await getUserBalances(user);
  if (b.hasUnlimited) {
    return { ok: true, used: "vip", credits: b.credits, matchCredits: b.matchCredits };
  }
  if (b.matchCredits > 0) {
    const nextMatch = b.matchCredits - 1;
    const { error } = await supabaseAdmin
      .from("user_credits")
      .update({ match_credits: nextMatch, updated_at: new Date().toISOString() })
      .eq("user_id", user.id);
    if (!error) return { ok: true, used: "match", credits: b.credits, matchCredits: nextMatch };
  }
  if (b.credits > 0) {
    const nextCred = b.credits - 1;
    const { error } = await supabaseAdmin
      .from("user_credits")
      .update({ credits: nextCred, updated_at: new Date().toISOString() })
      .eq("user_id", user.id);
    if (!error) return { ok: true, used: "universal", credits: nextCred, matchCredits: b.matchCredits };
  }
  return { ok: false, credits: b.credits, matchCredits: b.matchCredits };
}

/**
 * Idempotently records a paid order so duplicate webhook retries never double-credit.
 * Returns true if this is a brand-new order, false if already processed.
 */
export async function recordPaymentOrder({ orderId, provider = "lemonsqueezy", userId, userEmail, amountUsd, creditsGranted }) {
  if (!supabaseAdmin || !orderId) return false;
  const { data: existing } = await supabaseAdmin
    .from("payment_orders")
    .select("order_id")
    .eq("order_id", orderId)
    .maybeSingle();

  if (existing) return false;

  const { error } = await supabaseAdmin.from("payment_orders").insert({
    order_id: orderId,
    provider,
    user_id: userId || null,
    user_email: userEmail || "",
    amount_usd: Number(amountUsd || 0),
    credits_granted: Number(creditsGranted || 1)
  });
  if (error) {
    console.warn("recordPaymentOrder error:", error.message);
    return false;
  }
  return true;
}

// --- SEO Marketing Articles (Cloud Supabase + Safe Local Fallback) ---
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dbDir = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_ARTICLES_FILE = path.join(__dbDir, "data", "seo_articles.json");

function readLocalArticles() {
  try {
    if (!fs.existsSync(LOCAL_ARTICLES_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(LOCAL_ARTICLES_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalArticles(list) {
  try {
    const dir = path.dirname(LOCAL_ARTICLES_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(LOCAL_ARTICLES_FILE, JSON.stringify(list, null, 2), "utf8");
  } catch {}
}

export async function listSeoArticles(limit = 100) {
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from("seo_articles")
      .select("id, slug, title, meta_description, language, keywords, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (!error && Array.isArray(data)) return data;
    if (error) console.warn("listSeoArticles supabase fallback:", error.message);
  }
  return readLocalArticles().slice(0, limit);
}

export async function getSeoArticleBySlug(slug) {
  const clean = String(slug || "").trim().toLowerCase();
  if (!clean) return null;
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from("seo_articles")
      .select("*")
      .eq("slug", clean)
      .maybeSingle();
    if (!error && data) return data;
  }
  return readLocalArticles().find((a) => a.slug === clean) || null;
}

export async function saveSeoArticle(article) {
  const record = {
    slug: String(article.slug || "").trim().toLowerCase(),
    title: String(article.title || "").trim(),
    meta_description: String(article.meta_description || "").trim(),
    language: article.language === "en" ? "en" : "ar",
    keywords: String(article.keywords || "").trim(),
    body_html: String(article.body_html || "").trim()
  };

  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from("seo_articles")
      .upsert(record, { onConflict: "slug" })
      .select("*")
      .single();
    if (!error && data) return { storage: "supabase-cloud", article: data };
    if (error) console.warn("saveSeoArticle supabase fallback:", error.message);
  }

  const local = readLocalArticles().filter((a) => a.slug !== record.slug);
  const full = { id: `loc-${Date.now()}`, ...record, created_at: new Date().toISOString() };
  local.unshift(full);
  writeLocalArticles(local);
  return { storage: "local-file", article: full };
}

export async function deleteSeoArticle(idOrSlug) {
  const clean = String(idOrSlug || "").trim();
  if (!clean) return false;
  if (supabaseAdmin) {
    const { error } = await supabaseAdmin
      .from("seo_articles")
      .delete()
      .or(`id.eq.${clean},slug.eq.${clean}`);
    if (!error) return true;
  }
  const local = readLocalArticles();
  const next = local.filter((a) => a.id !== clean && a.slug !== clean);
  if (next.length !== local.length) {
    writeLocalArticles(next);
    return true;
  }
  return false;
}

// --- Autonomous SEO Marketing Agent State (Cloud Supabase + Local Fallback) ---
const LOCAL_AGENT_STATE_FILE = path.join(__dbDir, "data", "seo_agent_state.json");

function defaultAgentState() {
  return {
    phase: "phase1-salla",
    sallaQueue: [],
    processedUrls: [],
    customerProfile: null,
    gscKeywords: "",
    topicQueue: [],
    runHistory: [],
    lastRunAt: null
  };
}

export async function getSeoAgentState() {
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from("seo_agent_state")
      .select("state_json")
      .eq("id", "default")
      .maybeSingle();
    if (!error && data?.state_json) {
      return { storage: "supabase-cloud", state: { ...defaultAgentState(), ...data.state_json } };
    }
    if (error) console.warn("getSeoAgentState supabase fallback:", error.message);
  }
  try {
    if (fs.existsSync(LOCAL_AGENT_STATE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(LOCAL_AGENT_STATE_FILE, "utf8"));
      return { storage: "local-file", state: { ...defaultAgentState(), ...parsed } };
    }
  } catch {}
  return { storage: "local-file", state: defaultAgentState() };
}

export async function saveSeoAgentState(state) {
  const clean = { ...defaultAgentState(), ...state };
  if (supabaseAdmin) {
    const { error } = await supabaseAdmin
      .from("seo_agent_state")
      .upsert({
        id: "default",
        state_json: clean,
        updated_at: new Date().toISOString()
      });
    if (!error) return { storage: "supabase-cloud", state: clean };
    console.warn("saveSeoAgentState supabase fallback:", error.message);
  }
  try {
    const dir = path.dirname(LOCAL_AGENT_STATE_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(LOCAL_AGENT_STATE_FILE, JSON.stringify(clean, null, 2), "utf8");
  } catch {}
  return { storage: "local-file", state: clean };
}

// --- Client Support Messages, Complaints & Feedback (Cloud Supabase + Local Fallback) ---
const LOCAL_SUPPORT_FILE = path.join(__dbDir, "data", "support_messages.json");

function readLocalSupport() {
  try {
    if (!fs.existsSync(LOCAL_SUPPORT_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(LOCAL_SUPPORT_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalSupport(items) {
  try {
    const dir = path.dirname(LOCAL_SUPPORT_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(LOCAL_SUPPORT_FILE, JSON.stringify(items.slice(0, 500), null, 2), "utf8");
  } catch {}
}

export async function saveSupportMessage({ user = null, category = "general", name = "", email = "", message = "", context = "" }) {
  const cleanMsg = String(message || "").trim();
  if (!cleanMsg) throw new Error("Please write your message or issue details.");
  const record = {
    user_id: user?.id || null,
    user_email: String(email || user?.email || "").trim().slice(0, 160),
    sender_name: String(name || "").trim().slice(0, 120),
    category: String(category || "general").trim().slice(0, 60),
    message: cleanMsg.slice(0, 3000),
    context: String(context || "").trim().slice(0, 500),
    status: "open"
  };

  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from("support_messages")
      .insert(record)
      .select("*")
      .single();
    if (!error && data) return { storage: "supabase-cloud", item: data };
    if (error) console.warn("saveSupportMessage supabase fallback:", error.message);
  }

  const local = readLocalSupport();
  const full = { id: `sup-${Date.now()}`, ...record, created_at: new Date().toISOString() };
  local.unshift(full);
  writeLocalSupport(local);
  return { storage: "local-file", item: full };
}

export async function listSupportMessages(limit = 100) {
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from("support_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (!error && data) return { storage: "supabase-cloud", items: data };
    if (error) console.warn("listSupportMessages supabase fallback:", error.message);
  }
  return { storage: "local-file", items: readLocalSupport().slice(0, limit) };
}

export async function updateSupportMessageStatus(id, status = "resolved") {
  const cleanId = String(id || "").trim();
  const cleanStatus = status === "open" ? "open" : "resolved";
  if (!cleanId) return false;
  if (supabaseAdmin) {
    const { error } = await supabaseAdmin
      .from("support_messages")
      .update({ status: cleanStatus })
      .eq("id", cleanId);
    if (!error) return true;
  }
  const local = readLocalSupport();
  let changed = false;
  for (const item of local) {
    if (String(item.id) === cleanId) {
      item.status = cleanStatus;
      changed = true;
    }
  }
  if (changed) writeLocalSupport(local);
  return changed;
}

// --- Admin User Points, VIP Unlimited & 7-Day Free Trial Manager ---
export async function listUserCreditsAdmin(limit = 100) {
  if (!supabaseAdmin) return [];
  const { data, error } = await supabaseAdmin
    .from("user_credits")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(limit);
  if (error) {
    console.warn("listUserCreditsAdmin error:", error.message);
    return [];
  }
  return data || [];
}

export async function adminSetUserBalances({ email, credits, matchCredits, addCredits = 0, isVip, trialDays }) {
  if (!supabaseAdmin) throw new Error("Supabase admin not configured.");
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanEmail) throw new Error("Missing user email.");

  const { data: rows, error: findErr } = await supabaseAdmin
    .from("user_credits")
    .select("*")
    .ilike("user_email", cleanEmail)
    .limit(1);
  if (findErr) throw new Error(findErr.message);
  const existing = rows?.[0];
  if (!existing) throw new Error(`User "${cleanEmail}" not found yet — ask them to sign in with Google once first.`);

  const patch = {
    updated_at: new Date().toISOString()
  };
  if (addCredits) {
    patch.credits = Math.max(0, Number(existing.credits || 0) + Number(addCredits));
  } else if (credits !== undefined && credits !== null && credits !== "") {
    patch.credits = Math.max(0, Number(credits));
  }
  if (matchCredits !== undefined && matchCredits !== null && matchCredits !== "") {
    patch.match_credits = Math.max(0, Number(matchCredits));
  }
  if (typeof isVip === "boolean") {
    patch.is_vip = isVip;
  }
  if (trialDays !== undefined && trialDays !== null) {
    const days = Number(trialDays);
    patch.trial_until = days > 0 ? new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString() : null;
  }

  const { data, error } = await supabaseAdmin
    .from("user_credits")
    .update(patch)
    .eq("user_id", existing.user_id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/**
 * Permanently delete a user's personal data & Supabase Auth identity
 * (Mandatory for Google Play Data Safety & Apple Guideline 5.1.1(v)).
 */
export async function deleteUserAccountData(userId) {
  if (!userId) throw new Error("Missing user ID.");
  if (!supabaseAdmin) throw new Error("Cloud database not configured.");

  await supabaseAdmin.from("saved_reports").delete().eq("user_id", userId);
  await supabaseAdmin.from("user_credits").delete().eq("user_id", userId);
  await supabaseAdmin.from("support_messages").delete().eq("user_id", userId);
  await supabaseAdmin.from("usage_logs").update({ user_id: null, user_email: "" }).eq("user_id", userId);
  await supabaseAdmin.from("payment_orders").update({ user_id: null, user_email: "deleted" }).eq("user_id", userId);

  const { error: authErr } = await supabaseAdmin.auth.admin.deleteUser(userId);
  if (authErr) throw new Error("Account auth removal failed: " + authErr.message);
  return { deleted: true };
}

// ============================================================
// Verified Reader Reviews & Cached Real Sample Report (stored in seo_agent_state -> ZERO extra SQL!)
// ============================================================
const LOCAL_REVIEWS_FILE = path.join(__dbDir, "data", "reviews_v1.json");
const LOCAL_SAMPLES_FILE = path.join(__dbDir, "data", "samples_v1.json");
const REVIEWS_ROW_ID = "reviews_v1";

export async function getReviewsStore() {
  const def = { reviews: [], summary: { count: 0, avgRating: 0, avgAccuracy: 0, accuracyPct: 0, summaryAr: "", summaryEn: "", topThemesAr: [], topThemesEn: [] } };
  if (supabaseAdmin) {
    const { data } = await supabaseAdmin.from("seo_agent_state").select("state_json").eq("id", REVIEWS_ROW_ID).maybeSingle();
    if (data?.state_json && Array.isArray(data.state_json.reviews)) {
      return { ...def, ...data.state_json };
    }
    return def;
  }
  try {
    if (fs.existsSync(LOCAL_REVIEWS_FILE)) return { ...def, ...JSON.parse(fs.readFileSync(LOCAL_REVIEWS_FILE, "utf8")) };
  } catch {}
  return def;
}

export async function saveReviewsStore(store) {
  if (supabaseAdmin) {
    const { error } = await supabaseAdmin
      .from("seo_agent_state")
      .upsert({ id: REVIEWS_ROW_ID, state_json: store, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return;
  }
  try {
    const dir = path.dirname(LOCAL_REVIEWS_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(LOCAL_REVIEWS_FILE, JSON.stringify(store, null, 2), "utf8");
  } catch {}
}

export async function getCachedSampleReport(lang = "ar") {
  const rowId = `sample_nasser_zodiac_${lang === "en" ? "en" : "ar"}_v2`;
  if (supabaseAdmin) {
    const { data } = await supabaseAdmin.from("seo_agent_state").select("state_json").eq("id", rowId).maybeSingle();
    if (data?.state_json?.report) return data.state_json.report;
  }
  try {
    if (fs.existsSync(LOCAL_SAMPLES_FILE)) {
      const loc = JSON.parse(fs.readFileSync(LOCAL_SAMPLES_FILE, "utf8"));
      return loc[rowId] || null;
    }
  } catch {}
  return null;
}

export async function saveCachedSampleReport(lang = "ar", report) {
  const rowId = `sample_nasser_zodiac_${lang === "en" ? "en" : "ar"}_v2`;
  if (supabaseAdmin) {
    await supabaseAdmin
      .from("seo_agent_state")
      .upsert({ id: rowId, state_json: { report, savedAt: new Date().toISOString() }, updated_at: new Date().toISOString() });
    return;
  }
  try {
    const dir = path.dirname(LOCAL_SAMPLES_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const loc = fs.existsSync(LOCAL_SAMPLES_FILE) ? JSON.parse(fs.readFileSync(LOCAL_SAMPLES_FILE, "utf8")) : {};
    loc[rowId] = report;
    fs.writeFileSync(LOCAL_SAMPLES_FILE, JSON.stringify(loc, null, 2), "utf8");
  } catch {}
}
