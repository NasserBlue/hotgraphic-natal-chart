/**
 * HotGraphic Asset #1 (Zodiac) — Stage 3 Owner Operations, Dual-Client Voice,
 * Marketing Steering Queue, Per-Account .md Recovery Vault & A4 Executive PDF Report.
 * Zero Salla links (paused). Supabase cloud-first with automatic local JSON fallback.
 */

import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import puppeteer from "puppeteer-core";
import { isSupabaseConfigured, supabaseAdmin } from "./db.js";

const __opsDir = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__opsDir, "data");
const LOCAL_SETTINGS = path.join(DATA_DIR, "zodiac_admin_settings.json");
const LOCAL_FEEDBACK = path.join(DATA_DIR, "zodiac_feedback.json");
const LOCAL_DIRECTIVES = path.join(DATA_DIR, "zodiac_marketing_directives.json");

function readJson(file, fallback) {
  try {
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {}
  return fallback;
}

function writeJson(file, val) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(val, null, 2), "utf8");
  } catch {}
}

function escHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * OWASP CSV Injection safe cell serializer (neutralizes leading =, +, -, @, tab, CR).
 */
export function csvCell(v) {
  let s = String(v ?? "").replace(/\r?\n/g, " ");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

// ============================================================
// 1. Live DB-Backed LAUNCH_MODE ("paid" | "free")
// ============================================================
let cachedLaunchMode = null;

export async function loadInitialLaunchMode(defaultMode = "paid") {
  const fallback = defaultMode === "free" ? "free" : "paid";
  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      const { data } = await supabaseAdmin
        .from("zodiac_admin_settings")
        .select("value")
        .eq("key", "launch_mode")
        .maybeSingle();
      const v = data?.value?.mode;
      if (v === "free" || v === "paid") {
        cachedLaunchMode = v;
        return v;
      }
    } catch {}
  }
  const loc = readJson(LOCAL_SETTINGS, {});
  if (loc.launch_mode === "free" || loc.launch_mode === "paid") {
    cachedLaunchMode = loc.launch_mode;
    return loc.launch_mode;
  }
  cachedLaunchMode = fallback;
  return fallback;
}

export function getEffectiveLaunchMode(defaultMode = "paid") {
  if (cachedLaunchMode === "free" || cachedLaunchMode === "paid") return cachedLaunchMode;
  return defaultMode === "free" ? "free" : "paid";
}

export async function setLiveLaunchMode(mode) {
  const clean = String(mode || "").toLowerCase() === "free" ? "free" : "paid";
  cachedLaunchMode = clean;
  if (isSupabaseConfigured && supabaseAdmin) {
    const { error } = await supabaseAdmin
      .from("zodiac_admin_settings")
      .upsert({ key: "launch_mode", value: { mode: clean }, updated_at: new Date().toISOString() });
    if (error) console.warn("setLiveLaunchMode supabase error:", error.message);
  } else {
    const loc = readJson(LOCAL_SETTINGS, {});
    loc.launch_mode = clean;
    writeJson(LOCAL_SETTINGS, loc);
  }
  return clean;
}

// ============================================================
// 2. Dual-Client Voice Feedback Store (client_type: human | ai_agent)
// ============================================================
export async function saveFeedback({ clientType = "human", category = "friction", severity = "normal", route = "", userEmail = "", agentName = "", message = "", meta = {} } = {}) {
  const cleanMsg = String(message || "").trim().slice(0, 1500);
  if (cleanMsg.length < 3) throw new Error("Please provide a brief feedback message (at least 3 characters).");
  const entry = {
    id: `zfb-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`,
    client_type: clientType === "ai_agent" ? "ai_agent" : "human",
    category: String(category || "friction").trim().slice(0, 40),
    severity: ["low", "normal", "high"].includes(String(severity || "").toLowerCase()) ? String(severity).toLowerCase() : "normal",
    route: String(route || "").trim().slice(0, 120),
    user_email: String(userEmail || "").trim().slice(0, 120),
    agent_name: String(agentName || "").trim().slice(0, 80),
    message: cleanMsg,
    meta: meta && typeof meta === "object" ? meta : {},
    status: "open",
    created_at: new Date().toISOString()
  };

  if (isSupabaseConfigured && supabaseAdmin) {
    const { error } = await supabaseAdmin.from("zodiac_feedback").insert(entry);
    if (error) throw new Error(error.message);
    return { item: entry, storage: "supabase" };
  }
  const list = readJson(LOCAL_FEEDBACK, []);
  list.unshift(entry);
  writeJson(LOCAL_FEEDBACK, list.slice(0, 500));
  return { item: entry, storage: "local" };
}

export async function listFeedback(limit = 100) {
  if (isSupabaseConfigured && supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from("zodiac_feedback")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (!error && Array.isArray(data)) return data;
  }
  return readJson(LOCAL_FEEDBACK, []).slice(0, limit);
}

export async function updateFeedbackStatus(id, status = "resolved") {
  const clean = ["open", "triaged", "resolved", "dismissed"].includes(status) ? status : "resolved";
  if (isSupabaseConfigured && supabaseAdmin) {
    const { error } = await supabaseAdmin.from("zodiac_feedback").update({ status: clean }).eq("id", id);
    return !error;
  }
  const list = readJson(LOCAL_FEEDBACK, []);
  const row = list.find((x) => x.id === id);
  if (!row) return false;
  row.status = clean;
  writeJson(LOCAL_FEEDBACK, list);
  return true;
}

// ============================================================
// 3. Marketing Steering Queue (new_batch | article_fix | geo_upgrade | landing_hook)
// ============================================================
export async function listMarketingDirectives(limit = 80) {
  if (isSupabaseConfigured && supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from("zodiac_marketing_directives")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (!error && Array.isArray(data)) return data;
  }
  return readJson(LOCAL_DIRECTIVES, []).slice(0, limit);
}

export async function addMarketingDirective({ directiveType = "new_batch", language = "ar", title = "", notes = "" } = {}) {
  const cleanTitle = String(title || "").trim().slice(0, 220);
  if (cleanTitle.length < 3) throw new Error("Directive title is required.");
  const validType = ["new_batch", "article_fix", "geo_upgrade", "landing_hook"].includes(directiveType)
    ? directiveType
    : "new_batch";
  const entry = {
    id: `zdir-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`,
    directive_type: validType,
    language: language === "en" ? "en" : "ar",
    title: cleanTitle,
    notes: String(notes || "").trim().slice(0, 600),
    status: "queued",
    created_at: new Date().toISOString()
  };

  if (isSupabaseConfigured && supabaseAdmin) {
    const { error } = await supabaseAdmin.from("zodiac_marketing_directives").insert(entry);
    if (error) throw new Error(error.message);
    return entry;
  }
  const list = readJson(LOCAL_DIRECTIVES, []);
  list.unshift(entry);
  writeJson(LOCAL_DIRECTIVES, list.slice(0, 200));
  return entry;
}

export async function updateMarketingDirectiveStatus(id, status = "done") {
  const clean = ["queued", "in_progress", "done"].includes(status) ? status : "done";
  if (isSupabaseConfigured && supabaseAdmin) {
    const { error } = await supabaseAdmin.from("zodiac_marketing_directives").update({ status: clean }).eq("id", id);
    return !error;
  }
  const list = readJson(LOCAL_DIRECTIVES, []);
  const row = list.find((x) => x.id === id);
  if (!row) return false;
  row.status = clean;
  writeJson(LOCAL_DIRECTIVES, list);
  return true;
}

export async function deleteMarketingDirective(id) {
  if (isSupabaseConfigured && supabaseAdmin) {
    const { error } = await supabaseAdmin.from("zodiac_marketing_directives").delete().eq("id", id);
    return !error;
  }
  const list = readJson(LOCAL_DIRECTIVES, []).filter((x) => x.id !== id);
  writeJson(LOCAL_DIRECTIVES, list);
  return true;
}

// ============================================================
// 4. Saved Reports Vault & Per-Account .md Recovery Snapshot
// ============================================================
export async function listAllReportsAdmin(limit = 120) {
  if (!isSupabaseConfigured || !supabaseAdmin) return { reports: [], storage: "local" };
  const { data, error } = await supabaseAdmin
    .from("saved_reports")
    .select("id, user_email, person_name, gender, birth_date, birth_city, language, sun_sign, moon_sign, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return { reports: [], error: error.message };
  return { reports: data || [], storage: "supabase" };
}

export async function getReportByIdAdmin(id) {
  if (!isSupabaseConfigured || !supabaseAdmin || !id) return null;
  const { data, error } = await supabaseAdmin
    .from("saved_reports")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return data;
}

export function buildZodiacRecoveryMarkdown(row) {
  const r = row?.report_json || {};
  const isCompat = r.type === "compatibility";
  const lines = [
    `# HotGraphic Zodiac — Account Recovery Snapshot`,
    ``,
    `- **Report ID:** \`${row.id}\``,
    `- **Account Email:** ${row.user_email || "Guest"}`,
    `- **Generated At:** ${row.created_at || ""}`,
    `- **Language:** ${row.language || r.language || "ar"}`,
    ``
  ];

  if (isCompat) {
    lines.push(
      `## Two-Person Compatibility Summary`,
      `- **Relationship:** ${r.relationshipLabel || ""}`,
      `- **Person A:** ${r.personA?.name || ""} (${r.personA?.sunSign || ""} / ${r.personA?.moonSign || ""})`,
      `- **Person B:** ${r.personB?.name || ""} (${r.personB?.sunSign || ""} / ${r.personB?.moonSign || ""})`,
      ``,
      `### Core Chemistry`,
      r.coreChemistry?.summary || "",
      ``,
      `### Key Balance & Flow Highlights`,
      ...(r.balanceAndFlow || []).slice(0, 4).map((x) => `- **${x.title || ""}:** ${x.explanation || ""}`),
      ``,
      `### Protective Guidance`,
      ...(r.avoidToKeepA || r.avoidByBForA || []).slice(0, 3).map((x) => `- **For ${r.personA?.name || "A"} — ${x.title || ""}:** ${x.detail || ""}`),
      ...(r.avoidToKeepB || r.avoidByAForB || []).slice(0, 3).map((x) => `- **For ${r.personB?.name || "B"} — ${x.title || ""}:** ${x.detail || ""}`)
    );
  } else {
    lines.push(
      `## Subject Profile`,
      `- **Name:** ${row.person_name || r.subject?.name || ""}`,
      `- **Birth Date:** ${row.birth_date || r.subject?.birthDate || ""}`,
      `- **Birth City:** ${row.birth_city || r.subject?.city || ""}`,
      `- **Sun (Outer):** ${row.sun_sign || ""}`,
      `- **Moon (Inner):** ${row.moon_sign || ""}`,
      ``,
      `## 10 Planetary Placements`,
      ...(r.planets || []).map((p) => `- **${p.planet}:** ${p.sign} (${p.degree || ""}) — ${p.houseLabel || ""}`),
      ``,
      `## Core Strengths`,
      ...(r.zodiacOverview?.strengths || []).slice(0, 6).map((s) => (typeof s === "string" ? `- ${s}` : `- **${s.title || ""}:** ${s.description || s.text || ""}`)),
      ``,
      `## How-to-Deal Key Takeaways`,
      ...(r.howToDeal?.items || []).slice(0, 7).map((d) => `- **${d.label || d.title || ""}:** ${d.text || d.description || ""}`)
    );
  }
  return lines.join("\n") + "\n";
}

// ============================================================
// 5. Dual-Client Voice .md Bundle Export (For Antigravity v1.x Triage)
// ============================================================
export function buildClientVoiceMarkdownBundle({ feedback = [], support = [], reviews = [], alerts24h = {} } = {}) {
  const humanFb = feedback.filter((f) => f.client_type !== "ai_agent");
  const agentFb = feedback.filter((f) => f.client_type === "ai_agent");
  const openSupport = (support || []).filter((s) => s.status !== "resolved");
  const flaggedRev = (reviews || []).filter((r) => r.status === "flagged");

  const lines = [
    `# HotGraphic Zodiac — Dual-Client Voice & Friction Bundle`,
    `Generated: ${new Date().toISOString()}`,
    ``,
    `## Snapshot`,
    `- **Human Friction / UX Feedback:** ${humanFb.length} (${humanFb.filter((x) => x.status === "open").length} open)`,
    `- **AI-Agent Feedback (\`/api/agent-feedback\`):** ${agentFb.length} (${agentFb.filter((x) => x.status === "open").length} open)`,
    `- **Open Support Tickets:** ${openSupport.length}`,
    `- **Flagged Reviews:** ${flaggedRev.length}`,
    `- **24h Watchdog Errors:** ${alerts24h?.count || 0}`,
    ``,
    `## 1. AI-Agent Voice (\`client_type: ai_agent\`)`,
    ...(agentFb.length
      ? agentFb.slice(0, 40).map((f) => `- [${f.status}] (${f.created_at?.slice(0, 16) || ""}) **${f.agent_name || "External Agent"}** · \`${f.category}\` · \`${f.route || "/"}\`: ${f.message}`)
      : [`_No AI-agent feedback submitted yet._`]),
    ``,
    `## 2. Human Voice (\`client_type: human\`)`,
    ...(humanFb.length
      ? humanFb.slice(0, 40).map((f) => `- [${f.status}] (${f.created_at?.slice(0, 16) || ""}) **${f.user_email || "Guest"}** · \`${f.category}\` · \`${f.route || "/"}\`: ${f.message}`)
      : [`_No human friction nudges submitted yet._`]),
    ``,
    `## 3. Open Support Tickets`,
    ...(openSupport.length
      ? openSupport.slice(0, 30).map((s) => `- (${s.created_at?.slice(0, 16) || ""}) **${s.sender_name || s.user_email || "User"}** [${s.category}]: ${s.message}`)
      : [`_Zero open support tickets._`]),
    ``,
    `## 4. 24h Watchdog Anomalies`,
    ...((alerts24h?.recent || []).length
      ? alerts24h.recent.map((e) => `- (${e.at?.slice(0, 16) || ""}) **${e.category}**: ${e.message}`)
      : [`_Zero runtime anomalies in the last 24h._`])
  ];
  return lines.join("\n") + "\n";
}

// ============================================================
// 6. Executive Pulse & 0-100 Composite Health Score
// ============================================================
export function computeExecutivePulse(stats, { openErrors = 0, openFeedback = 0 } = {}) {
  const v24 = Number(stats?.pulse24h?.visits || 0);
  const p24 = Number(stats?.pulse24h?.profiles || 0);
  const a24 = Number(stats?.pulse24h?.agentProbes || 0);
  const revTotal = Number(stats?.totals?.revenueUsd || 0);
  const err24 = Number(stats?.alerts24h?.count ?? openErrors ?? 0);

  let status = "IDLE";
  if (v24 >= 5 || p24 >= 2 || a24 >= 3) status = "ACTIVE";
  else if (v24 > 0 || p24 > 0 || a24 > 0) status = "LOW PULSE";

  let score = 55;
  if (err24 === 0) score += 20;
  else score -= Math.min(35, err24 * 8);
  if (status === "ACTIVE") score += 15;
  else if (status === "LOW PULSE") score += 7;
  if (revTotal > 0) score += 10;
  if (openFeedback > 5) score -= 5;
  score = Math.max(0, Math.min(100, Math.round(score)));

  return { status, healthScore: score, visits24h: v24, actions24h: p24, agentProbes24h: a24, errors24h: err24 };
}

// ============================================================
// 7. Dedicated A4 Owner Executive PDF Report (Hardened Chromium)
// ============================================================
async function resolveChromiumPath() {
  const envPath = process.env.CHROME_EXECUTABLE_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (envPath && fs.existsSync(envPath)) return envPath;
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome"
  ];
  return candidates.find((p) => fs.existsSync(p)) || "";
}

export async function generateAdminExecutivePdfBuffer({ stats, pulse, launchMode, feedbackCount = 0, supportOpen = 0, directivesCount = 0, articlesCount = 0 }) {
  const chrome = await resolveChromiumPath();
  if (!chrome) throw new Error("Chromium executable unavailable for owner PDF export.");

  const revSplit = stats?.revenueSplit || { humanUsd: 0, agentUsd: 0 };
  const funnel = stats?.agentFunnel || { probes: 0, x402Challenges: 0, paidCalls: 0 };
  const ksaNow = new Date(Date.now() + 3 * 3600 * 1000).toISOString().replace("T", " ").slice(0, 16) + " KSA";
  const topSigns = (stats?.topSigns || []).slice(0, 6);
  const recentAlerts = (stats?.alerts24h?.recent || []).slice(0, 5);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  @page { size: A4 portrait; margin: 14mm 12mm 14mm 12mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Segoe UI", system-ui, sans-serif; color: #393747; font-size: 9.5pt; line-height: 1.45; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .banner { border: 1.5px solid #393747; border-top: 5px solid #F26F24; border-radius: 10px; padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
  .kicker { font-size: 8pt; font-weight: 800; color: #F26F24; text-transform: uppercase; letter-spacing: 0.05em; }
  h1 { margin: 3px 0 2px; font-size: 16pt; color: #393747; }
  .meta { font-size: 8.5pt; color: #737373; }
  .pulse-pill { padding: 6px 12px; border-radius: 999px; font-weight: 800; font-size: 8.5pt; background: #393747; color: #FFFFFF; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 12px; }
  .kpi { border: 1px solid #D1D1D1; border-radius: 8px; padding: 10px 12px; background: #FAFAFC; break-inside: avoid; }
  .kpi small { display: block; font-size: 7.6pt; color: #737373; font-weight: 700; text-transform: uppercase; }
  .kpi strong { display: block; font-size: 14pt; color: #393747; margin-top: 3px; }
  .kpi.accent { border-top: 3px solid #F26F24; }
  .sec-h { font-size: 11pt; font-weight: 800; color: #393747; border-bottom: 1.5px solid #393747; padding-bottom: 4px; margin: 12px 0 8px; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { border: 1px solid #D1D1D1; border-radius: 9px; padding: 10px 12px; break-inside: avoid; }
  table { width: 100%; border-collapse: collapse; font-size: 8.6pt; }
  th { background: #393747; color: #FFFFFF; text-align: left; padding: 5px 8px; font-size: 8pt; }
  td { padding: 5px 8px; border-top: 1px solid #E2E2E6; }
  .ok { color: #166534; font-weight: 700; }
  .warn { color: #991B1B; font-weight: 700; }
</style>
</head>
<body>
  <div class="banner">
    <div>
      <div class="kicker">HotGraphic · Owner Executive Operations Brief</div>
      <h1>Asset #1 — HotGraphic Zodiac (chart.hotgraphicksa.com)</h1>
      <div class="meta">Range: ${escHtml(stats?.range || "7d")} · Launch Mode: ${escHtml(String(launchMode || "paid").toUpperCase())} · Generated: ${escHtml(ksaNow)}</div>
    </div>
    <div style="text-align:right;">
      <div class="pulse-pill">${escHtml(pulse?.status || "IDLE")} · Health ${pulse?.healthScore ?? 0}/100</div>
    </div>
  </div>

  <div class="kpis">
    <div class="kpi"><small>Page Visits</small><strong>${stats?.totals?.visits || 0}</strong></div>
    <div class="kpi"><small>Profiles Generated</small><strong>${stats?.totals?.profiles || 0}</strong></div>
    <div class="kpi accent"><small>Human Revenue</small><strong>$${Number(revSplit.humanUsd || 0).toFixed(2)}</strong></div>
    <div class="kpi accent"><small>AI-Agent x402 Rev</small><strong>$${Number(revSplit.agentUsd || 0).toFixed(2)}</strong></div>
  </div>

  <div class="grid-2">
    <div class="card">
      <div class="sec-h" style="margin-top:0;">Dual-Economy &amp; AI-Agent Discovery Funnel</div>
      <table>
        <tbody>
          <tr><td>Unique Visitors</td><td><strong>${stats?.totals?.uniqueVisitors || 0}</strong></td></tr>
          <tr><td>Signed-In Google Accounts</td><td><strong>${stats?.totals?.registeredUsers || 0}</strong></td></tr>
          <tr><td>Saved Cloud Reports</td><td><strong>${stats?.totals?.savedReports || 0}</strong></td></tr>
          <tr><td>AI Agent Discovery Probes (/mcp, /openapi, /llms)</td><td><strong>${funnel.probes || 0}</strong></td></tr>
          <tr><td>Unpaid x402 402 Challenges</td><td><strong>${funnel.x402Challenges || 0}</strong></td></tr>
          <tr><td>Paid x402 Calls Settled</td><td><strong>${funnel.paidCalls || 0}</strong></td></tr>
        </tbody>
      </table>
    </div>
    <div class="card">
      <div class="sec-h" style="margin-top:0;">Top Zodiac Signs &amp; Operations Queue</div>
      <table>
        <tbody>
          ${topSigns.length ? topSigns.map((s) => `<tr><td>${escHtml(s.sign)}</td><td><strong>${s.count}</strong></td></tr>`).join("") : `<tr><td colspan="2">No profiles generated in this window.</td></tr>`}
          <tr><td>Published SEO/GEO Articles</td><td><strong>${articlesCount}</strong></td></tr>
          <tr><td>Queued Marketing Directives</td><td><strong>${directivesCount}</strong></td></tr>
          <tr><td>Open Client Voice / Support Items</td><td><strong>${feedbackCount + supportOpen}</strong></td></tr>
        </tbody>
      </table>
    </div>
  </div>

  <div class="sec-h">24-Hour System Watchdog &amp; Reliability</div>
  <div class="card">
    ${(stats?.alerts24h?.count || 0) === 0
      ? `<div class="ok">System Healthy — Zero runtime errors recorded in the last 24 hours across AI failover, PDF export, and payments.</div>`
      : `<div class="warn">${stats.alerts24h.count} runtime error(s) detected in the last 24h:</div>
         <ul style="margin:6px 0 0;padding-left:18px;">${recentAlerts.map((e) => `<li><strong>${escHtml(e.category)}</strong> (${escHtml(String(e.at || "").slice(11, 16))} UTC): ${escHtml(e.message)}</li>`).join("")}</ul>`}
  </div>
</body>
</html>`;

  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--disable-gpu"]
  });
  try {
    const page = await browser.newPage();
    await page.setJavaScriptEnabled(false);
    await page.setRequestInterception(true);
    page.on("request", (req) => {
      const u = req.url() || "";
      if (u === "about:blank" || u.startsWith("data:")) req.continue();
      else req.abort();
    });
    await page.setContent(html, { waitUntil: "load", timeout: 25000 });
    const bytes = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: "14mm", right: "12mm", bottom: "14mm", left: "12mm" }
    });
    return Buffer.from(bytes);
  } finally {
    await browser.close().catch(() => {});
  }
}
