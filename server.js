import "dotenv/config";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import express from "express";
import { fileURLToPath } from "url";
import { paymentMiddlewareFromConfig } from "@x402/express";
import { HTTPFacilitatorClient } from "@x402/core/server";
import { ExactStellarScheme } from "@x402/stellar/exact/server";
import { ExactEvmScheme } from "@x402/evm/exact/server";
import { ExactSvmScheme } from "@x402/svm/exact/server";
import { Keypair, StrKey } from "@stellar/stellar-sdk";
import { runSkill } from "./engine.js";
import { askCharacterAgent } from "./natal-agent.js";
import { generateCompatibilityReport, getInspiringExampleReport } from "./compatibility-engine.js";
import { askCompatibilityAgent } from "./compatibility-agent.js";
import { getNasserZodiacSampleReport, renderNasserZodiacSampleHtml } from "./zodiac-sample.js";
import { generateZodiacPdfBuffer, getNasserZodiacSamplePdfBuffer } from "./zodiac-pdf.js";
import { computeEphemerisMicro, computeSynastryMathMicro } from "./ephemeris-micro.js";
import { registerZodiacMcpRoutes } from "./mcp-server.js";
import {
  addMarketingDirective,
  buildClientVoiceMarkdownBundle,
  buildZodiacRecoveryMarkdown,
  computeExecutivePulse,
  deleteMarketingDirective,
  generateAdminExecutivePdfBuffer,
  getEffectiveLaunchMode,
  getReportByIdAdmin,
  listAllReportsAdmin,
  listFeedback,
  listMarketingDirectives,
  loadInitialLaunchMode,
  saveFeedback,
  setLiveLaunchMode,
  updateFeedbackStatus,
  updateMarketingDirectiveStatus
} from "./admin-ops.js";
import { computeReviewMetrics, moderateReviewWithAI, summarizeReviewsWithAI } from "./reviews-agent.js";
import {
  consumeChatCredit,
  createCheckoutOrder,
  getNetworkConfig,
  getOrder,
  parseUsdPrice,
  verifyCheckoutOrder
} from "./checkout.js";
import {
  getAnalyticsSummary,
  getLogsCsv,
  resetAnalyticsLogs,
  trackAgentDiscovery,
  trackCardPayment,
  trackChat,
  trackCheckoutCreated,
  trackError,
  trackProfile,
  trackVisit
} from "./analytics.js";
import { hasAnyAiKey } from "./ai-failover.js";
import { renderDeleteAccountPage, renderPrivacyPage, renderTermsPage } from "./legal-pages.js";
import {
  adminSetUserBalances,
  consumeMatchCredit,
  consumeUserCredit,
  deleteSeoArticle,
  deleteUserAccountData,
  deleteUserReport,
  getPublicSupabaseConfig,
  getReviewsStore,
  getSeoArticleBySlug,
  getUserBalances,
  getUserCredits,
  getUserFromRequest,
  getUserReportById,
  grantUserCredits,
  isSupabaseConfigured,
  listSeoArticles,
  listSupportMessages,
  listUserCreditsAdmin,
  listUserReports,
  recordPaymentOrder,
  saveReviewsStore,
  saveSeoArticle,
  saveSupportMessage,
  saveUserReport,
  updateSupportMessageStatus
} from "./db.js";
import {
  generateSeoArticleWithGemini,
  renderArticlesHubPage,
  renderLlmsTxt,
  renderSingleArticlePage,
  renderSitemapXml,
  renderZodiacGuidePage
} from "./seo.js";
import {
  fetchSallaPostNotes,
  refreshCustomerProfile,
  runSeoAutopilotStep,
  scanSallaZodiacBlogs
} from "./seo-agent.js";
import { getSeoAgentState } from "./db.js";
import {
  createLemonSqueezyCheckout,
  getCardPriceLabel,
  getCreditsPerOrder,
  isLemonSqueezyConfigured,
  parseOrderCreatedWebhook,
  verifyLemonSqueezySignature
} from "./lemonsqueezy.js";
import {
  capturePayPalOrder,
  createPayPalOrder,
  getPayPalCreditsPerOrder,
  getPayPalPriceLabel,
  getPublicPayPalConfig,
  isPayPalConfigured
} from "./paypal.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILLS_DIR = path.join(__dirname, "skills");
const PUBLIC_DIR = path.join(__dirname, "public");

const PORT = Number(process.env.PORT || 3001);
const LIVE_MAINNET_RECIPIENT = "GBCJPJUUZ3QHAQRQ6GQV56J2R22B4B4WLU4YF2XFBWL7HNOOYZGEBSN5";
const NETWORK = process.env.FORCE_TESTNET === "true" ? "stellar:testnet" : "stellar:pubnet";
const FACILITATOR_URL =
  NETWORK === "stellar:pubnet"
    ? "https://channels.openzeppelin.com/x402"
    : "https://x402.org/facilitator";
const CHAT_PRICE = process.env.NATAL_CHAT_PRICE || "$0.10";

const LAUNCH_MODE = process.env.DEMO_MODE === "true" ? "free" : "paid";
loadInitialLaunchMode(LAUNCH_MODE).catch(() => {});

const ADMIN_KEY = String(process.env.ADMIN_KEY || "").trim();

function getValidAccessCodes() {
  return new Set(
    String(process.env.ACCESS_CODES || "")
      .split(",")
      .map((c) => c.trim().toUpperCase())
      .filter(Boolean)
  );
}

const vipSessions = new Map();

function resolveRecipient() {
  if (NETWORK === "stellar:pubnet") return LIVE_MAINNET_RECIPIENT;
  const raw = (process.env.STELLAR_RECIPIENT || "").trim().replace(/['"]/g, "");
  if (!raw) return "";
  if (raw.startsWith("S")) {
    try {
      return Keypair.fromSecret(raw).publicKey();
    } catch {
      return "";
    }
  }
  return StrKey.isValidEd25519PublicKey(raw) ? raw : "";
}

function loadSkills() {
  const files = fs.readdirSync(SKILLS_DIR).filter((f) => f.endsWith(".json")).sort();
  return files.map((file) => JSON.parse(fs.readFileSync(path.join(SKILLS_DIR, file), "utf8")));
}

const skills = loadSkills();
const skillsById = new Map(skills.map((s) => [s.id, s]));
const PAY_TO = resolveRecipient();
const netCfg = getNetworkConfig(NETWORK);

const BASE_NETWORK = "eip155:8453";
const BASE_PAY_TO = String(
  process.env.X402_BASE_WALLET || process.env.BASE_RECIPIENT || "0x6d3ad905a8c32d766c353b906ac6ef1238fdd1fa"
).trim();
const SOLANA_NETWORK = "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp";
const SOLANA_PAY_TO = String(
  process.env.X402_SOLANA_WALLET || process.env.SOLANA_RECIPIENT || "74SbrmFQWXU2Z4wSNXkpHxSzfTmdFNafFPS3HeycJtAu"
).trim();
const PAYAI_FACILITATOR_URL = String(
  process.env.X402_FACILITATOR_URL || process.env.SOLANA_FACILITATOR_URL || "https://facilitator.payai.network"
).trim();

const needsOzKey = FACILITATOR_URL.includes("channels.openzeppelin.com");
const hasOzKey = Boolean(process.env.OZ_API_KEY?.trim());
const stellarX402Ready =
  process.env.ENABLE_STELLAR_X402 === "true" && Boolean(PAY_TO) && (!needsOzKey || hasOzKey);
const baseX402Ready = Boolean(BASE_PAY_TO);
const solanaX402Ready = Boolean(SOLANA_PAY_TO);
const x402Ready = baseX402Ready || solanaX402Ready || stellarX402Ready;

const facilitatorClients = [];
const schemeRegistrations = [];

if (baseX402Ready || solanaX402Ready) {
  facilitatorClients.push(new HTTPFacilitatorClient({ url: PAYAI_FACILITATOR_URL }));
}
if (baseX402Ready) {
  schemeRegistrations.push({ network: BASE_NETWORK, server: new ExactEvmScheme() });
}
if (solanaX402Ready) {
  schemeRegistrations.push({ network: SOLANA_NETWORK, server: new ExactSvmScheme() });
}
if (stellarX402Ready) {
  const stellarFacConfig = { url: FACILITATOR_URL };
  if (hasOzKey && needsOzKey) {
    stellarFacConfig.createAuthHeaders = async () => {
      const h = { Authorization: `Bearer ${process.env.OZ_API_KEY.trim()}` };
      return { verify: h, settle: h, supported: h };
    };
  }
  facilitatorClients.push(new HTTPFacilitatorClient(stellarFacConfig));
  schemeRegistrations.push({ network: NETWORK, server: new ExactStellarScheme() });
}

function buildAccepts(price) {
  const accepts = [];
  if (baseX402Ready) {
    accepts.push({
      scheme: "exact",
      price,
      network: BASE_NETWORK,
      payTo: BASE_PAY_TO
    });
  }
  if (solanaX402Ready) {
    accepts.push({
      scheme: "exact",
      price,
      network: SOLANA_NETWORK,
      payTo: SOLANA_PAY_TO
    });
  }
  if (stellarX402Ready) {
    accepts.push({
      scheme: "exact",
      price,
      network: NETWORK,
      payTo: PAY_TO
    });
  }
  return accepts;
}

const MICRO_PRICE = process.env.ZODIAC_MICRO_X402_PRICE || "$0.05";

const PAID_ROUTES = {};
PAID_ROUTES["POST /ephemeris-calc"] = {
  accepts: buildAccepts(MICRO_PRICE),
  description: "Fast deterministic VSOP87/ELP2000 10-planet birth chart math (longitudes, signs, degrees, houses, element counts, major aspects & optional SVG wheel, <30ms, $0.05 USDC)"
};
PAID_ROUTES["POST /synastry-math"] = {
  accepts: buildAccepts(MICRO_PRICE),
  description: "Fast deterministic two-person synastry geometry (inter-chart 0/60/90/120/180 aspects, orbs, 4-way Sun/Moon element chemistry & 180-deg balancing clusters, <30ms, $0.05 USDC)"
};
for (const skill of skills) {
  PAID_ROUTES[`POST /${skill.id}`] = {
    accepts: buildAccepts(skill.price),
    description: `${skill.title} — ${skill.description}`
  };
}
PAID_ROUTES["POST /natal-chat"] = {
  accepts: buildAccepts(CHAT_PRICE),
  description: "Ask follow-up questions to the Character Profile Advisor Agent"
};
PAID_ROUTES["POST /compatibility"] = {
  accepts: buildAccepts(process.env.COMPATIBILITY_X402_PRICE || "$0.50"),
  description: "HotGraphic Two-Person Positive Zodiac & Natal Chart Compatibility Guide (EN/AR, Male/Female) — 7 practical sections covering Sun+Moon chemistry, complementary balance, realistic challenges, essential keys, 5 chart-unique mutual gains, 3+3 rare mutual strengths, and calm protective guidance"
};
PAID_ROUTES["POST /compatibility-chat"] = {
  accepts: buildAccepts(CHAT_PRICE),
  description: "Ask follow-up questions to the live AI Relationship & Compatibility Advisor grounded in both charts"
};

let x402Middleware;
if (x402Ready) {
  x402Middleware = paymentMiddlewareFromConfig(
    PAID_ROUTES,
    facilitatorClients,
    schemeRegistrations,
    { appName: "HotGraphic Character Profile", testnet: NETWORK === "stellar:testnet" }
  );
} else {
  console.warn("x402 /paid routes paused (no active network configured).");
  x402Middleware = (_req, res) => {
    res.status(503).json({
      error: "x402 agent middleware unavailable"
    });
  };
}

const app = express();
app.set("trust proxy", 1);
app.use(express.json({
  limit: "2mb",
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));

const creditChatSessions = new Map(); // token -> { userId, remainingCredits }

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-PAYMENT, PAYMENT-SIGNATURE, Authorization, x-admin-key");
  res.setHeader("Access-Control-Expose-Headers", "PAYMENT-REQUIRED, X-PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PDF-Pages, Content-Disposition");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use(express.static(PUBLIC_DIR, {
  setHeaders(res, filePath) {
    if (/\.(html|js|css)$/i.test(filePath)) {
      res.setHeader("Cache-Control", "no-cache, must-revalidate");
    } else if (/\.(ttf|woff2|png|ico|webp|svg)$/i.test(filePath)) {
      res.setHeader("Cache-Control", "public, max-age=604800");
    }
  }
}));

// Branded HotGraphic favicon for browsers & x402scan directory listing
const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#393747"/><circle cx="32" cy="32" r="21" fill="none" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1.5"/><circle cx="32" cy="32" r="16" fill="none" stroke="#F26F24" stroke-width="3.2"/><path d="M32 14 L34.5 29.5 L50 32 L34.5 34.5 L32 50 L29.5 34.5 L14 32 L29.5 29.5 Z" fill="#F26F24"/><circle cx="32" cy="32" r="4" fill="#FFFFFF"/></svg>`;
app.get(["/favicon.ico", "/favicon.svg"], (_req, res) => {
  res.setHeader("Content-Type", "image/svg+xml");
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.send(FAVICON_SVG);
});

// Private Owner Dashboard page & APIs
app.get("/admin", (_req, res) => {
  res.setHeader("Cache-Control", "no-cache, must-revalidate");
  res.sendFile(path.join(PUBLIC_DIR, "admin.html"));
});

function getClientIp(req) {
  return String(req?.headers?.["x-forwarded-for"] || req?.ip || req?.socket?.remoteAddress || "unknown").split(",")[0].trim();
}

function safeCompareKey(a, b) {
  if (!a || !b) return false;
  const hA = crypto.createHash("sha256").update(String(a)).digest();
  const hB = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(hA, hB);
}

const adminFailMap = new Map();
const supportRateMap = new Map();
const pdfRateMap = new Map();

function checkRateLimit(map, ip, maxCount, windowMs) {
  const now = Date.now();
  if (map.size > 1000) {
    for (const [k, v] of map.entries()) {
      if (now > v.resetAt) map.delete(k);
    }
  }
  const entry = map.get(ip);
  if (!entry || now > entry.resetAt) {
    map.set(ip, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxCount - 1 };
  }
  entry.count += 1;
  return { allowed: entry.count <= maxCount, remaining: Math.max(0, maxCount - entry.count) };
}

function requireAdmin(req, res, next) {
  if (!ADMIN_KEY) {
    return res.status(503).json({ error: "Admin dashboard disabled — ADMIN_KEY is not configured on the server." });
  }
  const ip = getClientIp(req);
  const now = Date.now();
  const failEntry = adminFailMap.get(ip);
  if (failEntry && now < failEntry.resetAt && failEntry.count >= 12) {
    return res.status(429).json({ error: "Too many failed admin attempts. Please wait 15 minutes." });
  }
  const provided = String(req.headers["x-admin-key"] || "").trim();
  if (!safeCompareKey(provided, ADMIN_KEY)) {
    checkRateLimit(adminFailMap, ip, 12, 15 * 60 * 1000);
    return res.status(401).json({ error: "Unauthorized — invalid ADMIN_KEY" });
  }
  adminFailMap.delete(ip);
  next();
}

app.get("/api/admin/stats", requireAdmin, async (req, res) => {
  const summary = await getAnalyticsSummary({
    range: req.query.range || "7d",
    from: req.query.from || "",
    to: req.query.to || ""
  });
  const liveMode = getEffectiveLaunchMode(LAUNCH_MODE);
  const pulse = computeExecutivePulse(summary);
  res.json({ launchMode: liveMode, network: BASE_NETWORK, networks: [BASE_NETWORK, SOLANA_NETWORK], pulse, ...summary });
});

app.get("/api/admin/settings", requireAdmin, async (_req, res) => {
  res.json({
    launchMode: getEffectiveLaunchMode(LAUNCH_MODE),
    aiLive: hasAnyAiKey(),
    supabase: isSupabaseConfigured,
    paypal: isPayPalConfigured(),
    x402Ready
  });
});

app.post("/api/admin/settings/launch-mode", requireAdmin, async (req, res) => {
  try {
    const mode = await setLiveLaunchMode(req.body?.mode);
    res.json({ ok: true, launchMode: mode });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Admin Saved Reports Vault + Per-Account .md Recovery Snapshot
app.get("/api/admin/reports", requireAdmin, async (req, res) => {
  const limit = Math.max(10, Math.min(250, Number(req.query.limit) || 100));
  res.json(await listAllReportsAdmin(limit));
});

app.get("/api/admin/reports/:id/recovery.md", requireAdmin, async (req, res) => {
  const row = await getReportByIdAdmin(req.params.id);
  if (!row) return res.status(404).send("Saved report not found.");
  const md = buildZodiacRecoveryMarkdown(row);
  const slug = String(row.person_name || row.id || "report").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 28) || "report";
  res.setHeader("Content-Type", "text/markdown; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="HotGraphic-Zodiac-Recovery-${slug}.md"`);
  res.send(md);
});

app.get("/api/admin/reports/:id/pdf", requireAdmin, async (req, res) => {
  try {
    const row = await getReportByIdAdmin(req.params.id);
    if (!row || !row.report_json) return res.status(404).json({ error: "Saved report not found." });
    const { buffer, pages } = await generateZodiacPdfBuffer(row.report_json);
    const slug = String(row.person_name || row.id || "Report").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 28) || "Report";
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="HotGraphic-Zodiac-${slug}.pdf"`);
    res.setHeader("X-PDF-Pages", String(pages || 0));
    res.setHeader("Cache-Control", "no-store");
    res.send(buffer);
  } catch (err) {
    console.error("Admin Zodiac report PDF failed:", err);
    res.status(500).json({ error: "Report PDF generation failed." });
  }
});

// Pillar 3: Marketing Steering Queue
app.get("/api/admin/directives", requireAdmin, async (_req, res) => {
  res.json({ directives: await listMarketingDirectives(80) });
});
app.post("/api/admin/directives", requireAdmin, async (req, res) => {
  try {
    const item = await addMarketingDirective(req.body || {});
    res.json({ ok: true, directive: item });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.patch("/api/admin/directives/:id", requireAdmin, async (req, res) => {
  res.json({ ok: await updateMarketingDirectiveStatus(req.params.id, req.body?.status || "done") });
});
app.delete("/api/admin/directives/:id", requireAdmin, async (req, res) => {
  res.json({ deleted: await deleteMarketingDirective(req.params.id) });
});

// Pillar 4: Dual-Client Voice (Human + AI Agent Feedback) & .md Export Bundle
app.post("/api/feedback", async (req, res) => {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(supportRateMap, ip, 12, 15 * 60 * 1000).allowed) {
      return res.status(429).json({ error: "Too many feedback submissions. Please wait a few minutes." });
    }
    const user = await getUserFromRequest(req);
    const body = req.body || {};
    const saved = await saveFeedback({
      clientType: "human",
      category: body.category || "friction",
      severity: body.severity || "normal",
      route: body.route || "/",
      userEmail: user?.email || body.email || "",
      message: body.message || "",
      meta: body.meta || {}
    });
    res.json({ ok: true, id: saved.item.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/agent-feedback", async (req, res) => {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(supportRateMap, ip, 20, 15 * 60 * 1000).allowed) {
      return res.status(429).json({ error: "Rate limit exceeded." });
    }
    const body = req.body || {};
    const saved = await saveFeedback({
      clientType: "ai_agent",
      category: body.category || "api_friction",
      severity: body.severity || "normal",
      route: body.endpoint || body.route || "/mcp",
      agentName: body.agent_name || body.agentName || req.headers["user-agent"] || "External AI Agent",
      message: body.message || "",
      meta: body.meta || {}
    });
    res.json({ ok: true, id: saved.item.id, received: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/admin/feedback", requireAdmin, async (_req, res) => {
  res.json({ items: await listFeedback(120) });
});
app.patch("/api/admin/feedback/:id", requireAdmin, async (req, res) => {
  res.json({ ok: await updateFeedbackStatus(req.params.id, req.body?.status || "resolved") });
});

app.get("/api/admin/client-voice.md", requireAdmin, async (_req, res) => {
  const [feedback, sup, rev, stats] = await Promise.all([
    listFeedback(120),
    listSupportMessages(80),
    getReviewsStore(),
    getAnalyticsSummary({ range: "7d" })
  ]);
  const md = buildClientVoiceMarkdownBundle({
    feedback,
    support: sup.items || [],
    reviews: rev.reviews || [],
    alerts24h: stats.alerts24h
  });
  res.setHeader("Content-Type", "text/markdown; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="HotGraphic-Zodiac-Client-Voice-${new Date().toISOString().slice(0, 10)}.md"`);
  res.send(md);
});

app.get("/api/admin/report.pdf", requireAdmin, async (req, res) => {
  try {
    const range = String(req.query.range || "7d");
    const [stats, fb, sup, dirs, arts] = await Promise.all([
      getAnalyticsSummary({ range }),
      listFeedback(100),
      listSupportMessages(80),
      listMarketingDirectives(80),
      listSeoArticles(100)
    ]);
    const pulse = computeExecutivePulse(stats);
    const buf = await generateAdminExecutivePdfBuffer({
      stats,
      pulse,
      launchMode: getEffectiveLaunchMode(LAUNCH_MODE),
      feedbackCount: fb.filter((x) => x.status === "open").length,
      supportOpen: (sup.items || []).filter((x) => x.status === "open").length,
      directivesCount: dirs.filter((x) => x.status === "queued").length,
      articlesCount: (arts || []).length
    });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="HotGraphic-Zodiac-Owner-Brief-${new Date().toISOString().slice(0, 10)}.pdf"`);
    res.send(buf);
  } catch (err) {
    res.status(500).json({ error: "Owner PDF failed: " + err.message });
  }
});

app.get("/api/admin/logs.csv", requireAdmin, async (req, res) => {
  const csv = await getLogsCsv({
    range: req.query.range || "all",
    from: req.query.from || "",
    to: req.query.to || ""
  });
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", "attachment; filename=hotgraphic_logs.csv");
  res.send(csv);
});

app.post("/api/admin/reset-logs", requireAdmin, async (_req, res) => {
  try {
    await resetAnalyticsLogs();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin SEO Article Marketing Agent APIs
app.get("/api/admin/seo/articles", requireAdmin, async (_req, res) => {
  const articles = await listSeoArticles(100);
  res.json({ articles });
});

app.post("/api/admin/seo/generate", requireAdmin, async (req, res) => {
  try {
    const topic = String(req.body?.topic || "").trim();
    const language = req.body?.language === "en" ? "en" : "ar";
    const keywords = String(req.body?.keywords || "").trim();
    const sourceNotes = String(req.body?.sourceNotes || "").trim();
    if (!topic) return res.status(400).json({ error: "Please enter a topic." });

    const existingArticles = await listSeoArticles(30);
    const generated = await generateSeoArticleWithGemini({ topic, language, keywords, sourceNotes, existingArticles });
    const saved = await saveSeoArticle(generated);
    res.json({
      ok: true,
      storage: saved.storage,
      url: `/articles/${encodeURIComponent(saved.article.slug)}`,
      article: saved.article
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/admin/seo/upgrade/:slug", requireAdmin, async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    const existing = await getSeoArticleBySlug(slug);
    if (!existing) return res.status(404).json({ error: "Article not found." });

    const existingArticles = await listSeoArticles(30);
    let sourceNotes = "";
    try {
      const { state } = await getSeoAgentState();
      const matchRun = (state?.runHistory || []).find((r) => r.slug === slug && r.sourceUrl);
      if (matchRun?.sourceUrl) {
        sourceNotes = await fetchSallaPostNotes(matchRun.sourceUrl);
      }
    } catch {}

    const generated = await generateSeoArticleWithGemini({
      topic: existing.title,
      language: existing.language === "en" ? "en" : "ar",
      keywords: existing.keywords || existing.title,
      sourceNotes,
      existingArticles,
      preserveSlug: existing.slug
    });
    const saved = await saveSeoArticle(generated);
    res.json({
      ok: true,
      storage: saved.storage,
      url: `/articles/${encodeURIComponent(saved.article.slug)}`,
      article: saved.article
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/admin/seo/articles/:id", requireAdmin, async (req, res) => {
  const deleted = await deleteSeoArticle(req.params.id);
  res.json({ deleted });
});

// Autonomous SEO Marketing Agent APIs (Phase 1 Salla Blogs -> Phase 2 Customer Profile & GSC)
app.get("/api/admin/seo/agent-state", requireAdmin, async (_req, res) => {
  try {
    const data = await getSeoAgentState();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/seo/scan-salla", requireAdmin, async (_req, res) => {
  try {
    const result = await scanSallaZodiacBlogs();
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/admin/seo/customer-profile", requireAdmin, async (req, res) => {
  try {
    const title = String(req.body?.title || "").trim();
    const gscKeywords = typeof req.body?.gscKeywords === "string" ? req.body.gscKeywords : undefined;
    const result = await refreshCustomerProfile({ title, gscKeywords });
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/admin/seo/autopilot-step", requireAdmin, async (_req, res) => {
  try {
    const result = await runSeoAutopilotStep();
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Client Support / Payment Issue / Feedback Inbox APIs
app.post("/api/support", async (req, res) => {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(supportRateMap, ip, 10, 15 * 60 * 1000).allowed) {
      return res.status(429).json({ error: "Too many support requests. Please wait a few minutes and try again." });
    }
    const user = await getUserFromRequest(req);
    const { category, name, email, message, context } = req.body || {};
    const saved = await saveSupportMessage({ user, category, name, email, message, context });
    res.json({ ok: true, id: saved.item.id, storage: saved.storage });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/admin/support", requireAdmin, async (_req, res) => {
  try {
    const data = await listSupportMessages(100);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch("/api/admin/support/:id", requireAdmin, async (req, res) => {
  try {
    const ok = await updateSupportMessageStatus(req.params.id, req.body?.status || "resolved");
    res.json({ ok });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Verified Reader Reviews & AI Moderation Agent (Public + Admin)
app.get("/api/reviews", async (_req, res) => {
  try {
    const store = await getReviewsStore();
    const approved = (store.reviews || []).filter((r) => r.status === "approved");
    approved.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const metrics = computeReviewMetrics(approved);
    res.json({
      summary: { ...store.summary, ...metrics },
      reviews: approved.slice(0, 40).map((r) => ({
        id: r.id,
        displayName: r.displayName,
        styleBadge: r.styleBadge,
        reportType: r.reportType,
        rating: r.rating,
        accuracyRating: r.accuracyRating,
        accuratePoint: r.accuratePoint,
        attentionPoint: r.attentionPoint,
        actionTaken: r.actionTaken,
        featured: Boolean(r.featured),
        verified: Boolean(r.verified),
        createdAt: r.createdAt
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/reviews", async (req, res) => {
  try {
    const user = await getUserFromRequest(req);
    const body = req.body || {};
    const rating = Math.max(1, Math.min(5, Math.round(Number(body.rating) || 0)));
    const accuracyRating = Math.max(1, Math.min(5, Math.round(Number(body.accuracyRating) || rating)));
    if (!rating) return res.status(400).json({ error: "Please select a 1–5 star rating." });

    const displayName = String(body.displayName || "").trim().slice(0, 60) || (body.language === "en" ? "Verified Reader" : "قارئ موثّق");
    const accuratePoint = String(body.accuratePoint || "").trim().slice(0, 700);
    const attentionPoint = String(body.attentionPoint || "").trim().slice(0, 700);
    const actionTaken = String(body.actionTaken || "").trim().slice(0, 700);
    const styleBadge = String(body.styleBadge || "Zodiac").trim().slice(0, 32);
    const reportType = body.reportType === "match" ? "match" : "zodiac";
    const orderId = String(body.orderId || "").trim();
    const chatToken = String(body.chatToken || "").trim();
    const vipToken = String(body.vipToken || "").trim();
    const isVerified = Boolean(
      user?.id ||
      (orderId && getOrder(orderId)) ||
      (chatToken && creditChatSessions.has(chatToken)) ||
      (vipToken && vipSessions.has(vipToken))
    );

    if (!isVerified) {
      return res.status(401).json({ error: "Only verified readers who generated a report can submit a review." });
    }

    const mod = await moderateReviewWithAI({
      rating,
      accuracyRating,
      accuratePoint,
      attentionPoint,
      actionTaken,
      displayName,
      productName: "HotGraphic Zodiac & Natal Chart"
    });

    const store = await getReviewsStore();
    const entry = {
      id: `zrev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      displayName,
      userEmail: user?.email || "",
      styleBadge,
      reportType,
      rating,
      accuracyRating,
      accuratePoint,
      attentionPoint,
      actionTaken,
      verified: true,
      featured: false,
      status: mod.status,
      flagReason: mod.flagReason || "",
      createdAt: new Date().toISOString()
    };
    store.reviews = [entry, ...(store.reviews || [])].slice(0, 300);

    if (entry.status === "approved") {
      const approved = store.reviews.filter((r) => r.status === "approved");
      store.summary = await summarizeReviewsWithAI(approved, "HotGraphic Zodiac & Natal Chart");
    }
    await saveReviewsStore(store);

    res.json({
      ok: true,
      status: entry.status,
      review: { id: entry.id, status: entry.status }
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/admin/reviews", requireAdmin, async (_req, res) => {
  res.json(await getReviewsStore());
});

app.post("/api/admin/reviews/:id", requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id || "");
    const { status, featured, action } = req.body || {};
    const store = await getReviewsStore();
    if (action === "delete") {
      store.reviews = (store.reviews || []).filter((r) => r.id !== id);
    } else {
      const item = (store.reviews || []).find((r) => r.id === id);
      if (!item) return res.status(404).json({ error: "Review not found." });
      if (["approved", "flagged", "hidden"].includes(status)) item.status = status;
      if (typeof featured === "boolean") item.featured = featured;
    }
    const approved = (store.reviews || []).filter((r) => r.status === "approved");
    store.summary = await summarizeReviewsWithAI(approved, "HotGraphic Zodiac & Natal Chart");
    await saveReviewsStore(store);
    res.json({ ok: true, summary: store.summary });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Dedicated Bilingual 7-Step Landing Page (/start)
app.get(["/start", "/landing"], (_req, res) => {
  res.setHeader("Cache-Control", "no-cache, must-revalidate");
  res.sendFile(path.join(PUBLIC_DIR, "landing.html"));
});

// Server-Side Executive A4 PDF Export (Single Character Profile + Two-Person Compatibility)
app.post("/api/zodiac/pdf", async (req, res) => {
  try {
    const rl = checkRateLimit(pdfRateMap, getClientIp(req), 12, 10 * 60 * 1000);
    if (!rl.allowed) {
      return res.status(429).json({ error: "Too many PDF requests. Please wait a few minutes." });
    }
    const report = req.body?.report || req.body;
    if (!report || (!report.planets && report.type !== "compatibility")) {
      return res.status(400).json({ error: "Invalid report payload for PDF generation." });
    }
    const { buffer, pages } = await generateZodiacPdfBuffer(report);
    const rawSlug = report.type === "compatibility"
      ? `HotGraphic-Zodiac-Match`
      : `HotGraphic-Zodiac-${String(report.subject?.name || "Profile").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 28) || "Profile"}`;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${rawSlug}.pdf"`);
    res.setHeader("X-PDF-Pages", String(pages || 0));
    res.send(buffer);
  } catch (err) {
    console.error("Zodiac PDF generation error:", err);
    trackError(req, { category: "pdf_fail", route: "/api/zodiac/pdf", message: err.message });
    res.status(err.statusCode || 500).json({ error: "PDF generation failed: " + err.message });
  }
});

app.get("/api/zodiac/sample-pdf", async (req, res) => {
  try {
    const lang = req.query.lang === "en" ? "en" : "ar";
    const { buffer, pages } = await getNasserZodiacSamplePdfBuffer(lang, getNasserZodiacSampleReport);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="HotGraphic-Zodiac-Sample-Nasser-${lang.toUpperCase()}.pdf"`);
    res.setHeader("X-PDF-Pages", String(pages || 0));
    res.send(buffer);
  } catch (err) {
    trackError(req, { category: "pdf_fail", route: "/api/zodiac/sample-pdf", message: err.message });
    res.status(500).json({ error: "Sample PDF failed: " + err.message });
  }
});

// Real Full Sample Report Preview (Nasser Al-Jubaili — May 26, 1992, Jubail Industrial City, KSA)
app.get("/sample", async (req, res) => {
  try {
    const lang = req.query.lang === "en" ? "en" : "ar";
    const [report, store] = await Promise.all([getNasserZodiacSampleReport(lang), getReviewsStore()]);
    const approved = (store.reviews || []).filter((r) => r.status === "approved");
    const summary = { ...store.summary, ...computeReviewMetrics(approved) };
    res.type("html").send(renderNasserZodiacSampleHtml(report, lang, { summary }));
  } catch (err) {
    res.status(500).send("Could not load sample report: " + err.message);
  }
});

// Admin User Points & Free Trial Control
app.get("/api/admin/users/credits", requireAdmin, async (_req, res) => {
  try {
    const users = await listUserCreditsAdmin(100);
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/users/credits", requireAdmin, async (req, res) => {
  try {
    const { email, credits, matchCredits, addCredits, isVip, trialDays } = req.body || {};
    const updated = await adminSetUserBalances({ email, credits, matchCredits, addCredits, isVip, trialDays });
    res.json({ ok: true, user: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Public SEO Pages, Zodiac Guides, Articles Hub, Sitemap & Robots.txt (Welcoming AI Search & GEO Crawlers)
app.get("/robots.txt", (req, res) => {
  const baseUrl = getPublicBaseUrl(req);
  res.type("text/plain; charset=utf-8").send([
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /api/admin/",
    "",
    "User-agent: GPTBot",
    "Allow: /",
    "User-agent: OAI-SearchBot",
    "Allow: /",
    "User-agent: PerplexityBot",
    "Allow: /",
    "User-agent: ClaudeBot",
    "Allow: /",
    "User-agent: Google-Extended",
    "Allow: /",
    "",
    `Sitemap: ${baseUrl}/sitemap.xml`,
    `# AI Agents & LLMs: ${baseUrl}/llms.txt`
  ].join("\n"));
});

app.get("/sitemap.xml", async (req, res) => {
  const baseUrl = getPublicBaseUrl(req);
  const articles = await listSeoArticles(200);
  res.type("application/xml").send(renderSitemapXml(articles, baseUrl));
});

app.get("/zodiac/:sign", (req, res) => {
  const baseUrl = getPublicBaseUrl(req);
  const lang = req.query.lang === "en" ? "en" : "ar";
  const html = renderZodiacGuidePage(req.params.sign, baseUrl, lang);
  if (!html) return res.status(404).send("Zodiac sign not found");
  res.type("text/html; charset=utf-8").send(html);
});

app.get("/articles", async (req, res) => {
  const baseUrl = getPublicBaseUrl(req);
  const lang = req.query.lang === "en" ? "en" : "ar";
  const articles = await listSeoArticles(100);
  res.type("text/html; charset=utf-8").send(renderArticlesHubPage(articles, baseUrl, lang));
});

app.get("/articles/:slug", async (req, res) => {
  const baseUrl = getPublicBaseUrl(req);
  const [article, allArticles] = await Promise.all([
    getSeoArticleBySlug(req.params.slug),
    listSeoArticles(30)
  ]);
  if (!article) return res.status(404).send("Article not found");
  res.type("text/html; charset=utf-8").send(renderSingleArticlePage(article, baseUrl, allArticles));
});

// Public Auth Config (safe anon key only)
app.get("/api/auth/config", (_req, res) => {
  res.json(getPublicSupabaseConfig());
});

// Signed-in User Credits & Direct In-Site PayPal / Card Checkout APIs (Upgrade 3)
app.get("/api/paypal/config", (_req, res) => {
  res.json(getPublicPayPalConfig());
});

app.post("/api/paypal/create-order", async (req, res) => {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return res.status(401).json({ error: "Please sign in with Google first so your purchased credit is saved to your account." });
    }
    const order = await createPayPalOrder({ user, packId: req.body?.packId || "pack_1" });
    res.json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/paypal/capture-order", async (req, res) => {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return res.status(401).json({ error: "Please sign in with Google first." });
    }
    const orderId = String(req.body?.orderId || "").trim();
    if (!orderId) return res.status(400).json({ error: "Missing orderId." });

    const cap = await capturePayPalOrder(orderId);
    if (!cap.ok) {
      return res.status(400).json({ error: `PayPal order not completed (status: ${cap.status})` });
    }
    if (cap.customId && cap.customId !== user.id) {
      return res.status(403).json({ error: "Order does not belong to the signed-in user." });
    }

    const creditsToGrant = Number(cap.creditsToGrant || getPayPalCreditsPerOrder() || 1);
    const isNew = await recordPaymentOrder({
      orderId: cap.orderId,
      provider: "paypal",
      userId: user.id,
      userEmail: user.email || cap.payerEmail,
      amountUsd: cap.amountUsd,
      creditsGranted: creditsToGrant
    });

    if (isNew) {
      await grantUserCredits({
        userId: user.id,
        userEmail: user.email || cap.payerEmail,
        amount: creditsToGrant
      });
      trackCardPayment({
        provider: "paypal",
        orderId: cap.orderId,
        userId: user.id,
        userEmail: user.email || cap.payerEmail,
        amountUsd: cap.amountUsd,
        creditsGranted: creditsToGrant
      });
    }

    const balances = await getUserBalances(user);
    res.json({
      ok: true,
      orderId: cap.orderId,
      credited: isNew,
      creditsGranted: isNew ? creditsToGrant : 0,
      totalCredits: balances.credits,
      matchCredits: balances.matchCredits,
      priceLabel: cap.priceLabel || `$${cap.amountUsd.toFixed(2)}`
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/credits", async (req, res) => {
  const user = await getUserFromRequest(req);
  const paypalEnabled = isPayPalConfigured();
  const cardEnabled = paypalEnabled || isLemonSqueezyConfigured();
  const priceLabel = getPayPalPriceLabel();
  const creditsPerOrder = paypalEnabled ? getPayPalCreditsPerOrder() : getCreditsPerOrder();

  if (!user) {
    return res.json({
      signedIn: false,
      credits: 0,
      matchCredits: 0,
      paypalEnabled,
      cardPaymentsEnabled: cardEnabled,
      cardPrice: priceLabel,
      creditsPerOrder
    });
  }
  const balances = await getUserBalances(user);
  res.json({
    signedIn: true,
    email: user.email,
    credits: balances.credits,
    matchCredits: balances.matchCredits,
    isVip: balances.isVip,
    trialUntil: balances.trialUntil,
    hasUnlimited: balances.hasUnlimited,
    paypalEnabled,
    cardPaymentsEnabled: cardEnabled,
    cardPrice: priceLabel,
    creditsPerOrder
  });
});

app.post("/api/lemonsqueezy/checkout", async (req, res) => {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return res.status(401).json({ error: "Please sign in with Google first so your purchased credit is saved to your account." });
    }
    const origin = req.body?.redirectOrigin || `${req.protocol}://${req.get("host")}`;
    const result = await createLemonSqueezyCheckout({
      user,
      redirectUrl: `${origin}/?paid=1`
    });
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/webhooks/lemonsqueezy", async (req, res) => {
  const signature = req.headers["x-signature"];
  if (!verifyLemonSqueezySignature(req.rawBody, signature)) {
    return res.status(401).json({ error: "Invalid Lemon Squeezy webhook signature" });
  }

  try {
    const parsed = parseOrderCreatedWebhook(req.body || {});
    if (parsed.eventName !== "order_created" || parsed.status !== "paid") {
      return res.json({ received: true, ignored: true });
    }
    if (!parsed.userId) {
      console.warn("Lemon Squeezy order_created missing custom_data.user_id:", parsed.orderId);
      return res.json({ received: true, warning: "missing user_id" });
    }

    const creditsToGrant = getCreditsPerOrder();
    const isNew = await recordPaymentOrder({
      orderId: parsed.orderId,
      provider: "lemonsqueezy",
      userId: parsed.userId,
      userEmail: parsed.userEmail,
      amountUsd: parsed.totalUsd,
      creditsGranted: creditsToGrant
    });

    if (isNew) {
      await grantUserCredits({
        userId: parsed.userId,
        userEmail: parsed.userEmail,
        amount: creditsToGrant
      });
      trackCardPayment({
        provider: "lemonsqueezy",
        orderId: parsed.orderId,
        userId: parsed.userId,
        userEmail: parsed.userEmail,
        amountUsd: parsed.totalUsd,
        creditsGranted: creditsToGrant
      });
    }

    res.json({ received: true, credited: isNew, creditsGranted: isNew ? creditsToGrant : 0 });
  } catch (err) {
    console.error("Lemon Squeezy webhook processing error:", err.message);
    res.status(500).json({ error: "Webhook processing error" });
  }
});

app.post("/api/reports/generate-with-credit", async (req, res) => {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return res.status(401).json({ error: "Please sign in with Google first." });

    const bal = await getUserBalances(user);
    if (!bal.hasUnlimited && (bal.credits || 0) <= 0) {
      return res.status(402).json({ error: "No report credits remaining. Please purchase a credit first.", credits: 0 });
    }

    const skill = skillsById.get("natal-chart");
    const report = await runSkill(skill, req.body || {});

    const spent = await consumeUserCredit(user);
    if (!spent.ok) {
      return res.status(402).json({ error: "No report credits remaining. Please purchase a credit first.", credits: 0 });
    }

    const saved = await saveUserReport(user, report);
    trackProfile(req, { mode: "credit", report, revenueUsd: 0, user });

    const chatToken = `CRD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    creditChatSessions.set(chatToken, { userId: user.id, remainingCredits: 10 });

    res.json({
      mode: "credit",
      remainingCredits: spent.remaining,
      chatToken,
      chatCredits: 10,
      savedId: saved?.id || null,
      report
    });
  } catch (err) {
    trackError(req, { category: "report_fail", route: "/api/reports/generate-with-credit", message: err.message });
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/credits/chat", async (req, res) => {
  try {
    const user = await getUserFromRequest(req);
    const { chatToken, report, question, history } = req.body || {};
    const sess = creditChatSessions.get(String(chatToken || "").trim());
    if (!sess || sess.remainingCredits <= 0) {
      return res.status(402).json({ error: "All 10 included AI Advisor questions for this session have been used." });
    }
    const reply = await askCharacterAgent({ report, question, history });
    if (reply.aiLive) {
      sess.remainingCredits -= 1;
    } else {
      trackError(req, { category: "ai_fallback", route: "/api/credits/chat", message: "Character advisor returned offline fallback (zero chat credit deducted)", user });
    }
    trackChat(req, { mode: "credit", report, question, aiLive: reply.aiLive, revenueUsd: 0, user });
    res.json({ ...reply, remainingCredits: sess.remainingCredits });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Asset #2: Two-Person Compatibility Guide APIs ---
const exampleCache = new Map();

app.get("/api/compatibility/example", async (req, res) => {
  try {
    const lang = req.query.lang === "en" ? "en" : "ar";
    if (!exampleCache.has(lang)) {
      const report = await getInspiringExampleReport(lang);
      exampleCache.set(lang, report);
    }
    res.json({ mode: "example", report: exampleCache.get(lang) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/compatibility/generate-with-credit", async (req, res) => {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return res.status(401).json({ error: "Please sign in with Google first to claim your free compatibility match." });

    const bal = await getUserBalances(user);
    if (!bal.hasUnlimited && (bal.matchCredits || 0) <= 0 && (bal.credits || 0) <= 0) {
      return res.status(402).json({
        error: "No compatibility credits remaining. Top up a Universal Point Pack to unlock another match guide.",
        credits: bal.credits,
        matchCredits: bal.matchCredits
      });
    }

    // Generate full AI report BEFORE charging credit so a paying user NEVER loses a credit on a brief AI spike!
    const report = await generateCompatibilityReport(req.body || {});
    if (!report.aiLive) {
      trackError(req, { category: "ai_503", route: "/api/compatibility/generate-with-credit", message: "All AI providers failed for compatibility report (zero credits charged)", user });
      const ar = String(req.body?.language || "ar").toLowerCase() !== "en";
      return res.status(503).json({
        retryable: true,
        error: ar
          ? "خادم الذكاء الاصطناعي مزدحم للحظات — لم يُخصم من رصيدك أي شيء! اضغط إعادة المحاولة الآن."
          : "AI advisor is momentarily busy — zero credits were charged! Please click Retry now."
      });
    }

    const spent = await consumeMatchCredit(user);
    if (!spent.ok) {
      return res.status(402).json({
        error: "No compatibility credits remaining. Top up a Universal Point Pack to unlock another match guide.",
        credits: spent.credits,
        matchCredits: spent.matchCredits
      });
    }

    const saved = await saveUserReport(user, report);
    trackProfile(req, { mode: "compatibility", report, revenueUsd: 0, user });

    const chatToken = `MCH-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    creditChatSessions.set(chatToken, { userId: user.id, remainingCredits: 10 });

    res.json({
      mode: "compatibility-credit",
      remainingCredits: spent.credits,
      remainingMatchCredits: spent.matchCredits,
      chatToken,
      chatCredits: 10,
      savedId: saved?.id || null,
      report
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/compatibility/chat", async (req, res) => {
  try {
    const user = await getUserFromRequest(req);
    const { chatToken, report, question, history } = req.body || {};
    const sess = creditChatSessions.get(String(chatToken || "").trim());
    if (chatToken && sess) {
      if (sess.remainingCredits <= 0) {
        return res.status(402).json({ error: "All 10 included Relationship Advisor questions for this session have been used." });
      }
      const reply = await askCompatibilityAgent({ report, question, history });
      if (reply.aiLive) {
        sess.remainingCredits -= 1;
      } else {
        trackError(req, { category: "ai_fallback", route: "/api/compatibility/chat", message: "Relationship advisor returned offline fallback (zero chat credit deducted)", user });
      }
      trackChat(req, { mode: "compatibility", report, question, aiLive: reply.aiLive, revenueUsd: 0, user });
      return res.json({ ...reply, remainingCredits: sess.remainingCredits });
    }
    if (!user) return res.status(401).json({ error: "Sign in to chat with the Relationship Advisor." });
    const reply = await askCompatibilityAgent({ report, question, history });
    if (!reply.aiLive) {
      trackError(req, { category: "ai_fallback", route: "/api/compatibility/chat", message: "Relationship advisor returned offline fallback", user });
    }
    trackChat(req, { mode: "compatibility", report, question, aiLive: reply.aiLive, revenueUsd: 0, user });
    res.json({ ...reply, remainingCredits: 9 });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Signed-in User Saved Reports APIs
app.get("/api/reports", async (req, res) => {
  const user = await getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "Sign in with Google to view saved reports." });
  const reports = await listUserReports(user.id);
  res.json({ user: user.email, reports });
});

app.get("/api/reports/:id", async (req, res) => {
  const user = await getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const row = await getUserReportById(user.id, req.params.id);
  if (!row) return res.status(404).json({ error: "Saved report not found." });
  res.json({ id: row.id, createdAt: row.created_at, report: row.report_json });
});

app.delete("/api/reports/:id", async (req, res) => {
  const user = await getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const ok = await deleteUserReport(user.id, req.params.id);
  res.json({ deleted: ok });
});

// Store-Mandatory In-App Account Deletion (Google Play Data Safety & Apple 5.1.1(v))
app.delete("/api/account", async (req, res) => {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return res.status(401).json({ error: "Sign in required to delete your account." });
    const out = await deleteUserAccountData(user.id);
    res.json(out);
  } catch (err) {
    console.error("Account deletion failed:", err);
    res.status(500).json({ error: err.message || "Could not delete account right now." });
  }
});

// Public Bilingual Store-Compliance Pages (Accessible Without Login)
app.get("/privacy", (req, res) => {
  res.setHeader("Cache-Control", "no-cache, must-revalidate");
  res.type("html").send(renderPrivacyPage(req.query.lang === "en" ? "en" : "ar"));
});
app.get("/terms", (req, res) => {
  res.setHeader("Cache-Control", "no-cache, must-revalidate");
  res.type("html").send(renderTermsPage(req.query.lang === "en" ? "en" : "ar"));
});
app.get("/delete-account", (req, res) => {
  res.setHeader("Cache-Control", "no-cache, must-revalidate");
  res.type("html").send(renderDeleteAccountPage(req.query.lang === "en" ? "en" : "ar"));
});

// Visitor tracking
app.post("/api/track", async (req, res) => {
  const user = await getUserFromRequest(req);
  trackVisit(req, req.body?.referrer || req.headers.referer || "", user);
  res.json({ ok: true });
});

function getPublicBaseUrl(req) {
  const proto = req.headers["x-forwarded-proto"]?.toString().split(",")[0].trim() || req.protocol || "https";
  return `${proto}://${req.get("host")}`;
}

function buildOpenApiSpec(baseUrl) {
  return {
    openapi: "3.1.0",
    info: {
      title: "HotGraphic Zodiac, Astrology & Natal Chart Character Profile API",
      version: "1.0.0",
      description: "Pay-per-use Dual-Chain x402 Zodiac, Horoscope, Astrology & Natal Chart API (Base Mainnet eip155:8453 & Solana Mainnet USDC via PayAI) for generating Astrotheme-accurate birth-chart personality analysis (Arabic & English, Male/Female, 10 planets, SVG chart, strengths, Do's/Don'ts, How-to-Deal guide) and querying a live AI Character Advisor.",
      contact: {
        name: "HotGraphic",
        email: "HotGraphic.KSA@gmail.com",
        url: "https://chart.hotgraphicksa.com"
      }
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/paid/ephemeris-calc": {
        post: {
          operationId: "computeEphemerisMicro",
          tags: ["Utility"],
          summary: `Deterministic 10-Planet Ephemeris & Natal Chart Math (${MICRO_PRICE} USDC)`,
          description: "Zero-LLM, <30ms VSOP87/ELP2000 astronomical calculation returning exact planetary longitudes, zodiac signs, degrees, houses, element balance, major aspects, and optional SVG wheel.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["birth_date"],
                  properties: {
                    birth_date: { type: "string", format: "date", description: "Gregorian birth date (YYYY-MM-DD)", example: "1992-05-26" },
                    birth_city: { type: "string", description: "Nearest birth city for local timezone resolution", example: "Riyadh, Saudi Arabia" },
                    language: { type: "string", enum: ["en", "ar"], default: "en" },
                    include_svg: { type: "boolean", default: false, description: "Set true to include the Astrotheme-style Natal Wheel inline SVG" }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Deterministic 10-planet ephemeris JSON", content: { "application/json": { schema: { type: "object" } } } },
            "402": { description: "Payment Required via x402 (USDC on Base Mainnet eip155:8453 or Solana Mainnet)" }
          }
        }
      },
      "/paid/synastry-math": {
        post: {
          operationId: "computeSynastryMathMicro",
          tags: ["Utility"],
          summary: `Deterministic Two-Person Synastry Geometry & Element Math (${MICRO_PRICE} USDC)`,
          description: "Zero-LLM, <30ms astronomical synastry calculator returning inter-chart aspects (0/60/90/120/180 deg with orbs), 4-way Sun/Moon element chemistry, and 180-degree balancing clusters.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["person_a", "person_b"],
                  properties: {
                    language: { type: "string", enum: ["en", "ar"], default: "en" },
                    person_a: {
                      type: "object",
                      required: ["birth_date"],
                      properties: {
                        full_name: { type: "string", example: "Tariq" },
                        birth_date: { type: "string", format: "date", example: "1992-05-26" },
                        birth_city: { type: "string", example: "Riyadh, Saudi Arabia" }
                      }
                    },
                    person_b: {
                      type: "object",
                      required: ["birth_date"],
                      properties: {
                        full_name: { type: "string", example: "Sara" },
                        birth_date: { type: "string", format: "date", example: "1994-03-08" },
                        birth_city: { type: "string", example: "Jeddah, Saudi Arabia" }
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Deterministic cross-chart synastry geometry JSON", content: { "application/json": { schema: { type: "object" } } } },
            "402": { description: "Payment Required via x402 (USDC on Base Mainnet eip155:8453 or Solana Mainnet)" }
          }
        }
      },
      "/paid/natal-chart": {
        post: {
          operationId: "generateNatalCharacterProfile",
          summary: "Generate Zodiac, Astrology & Natal Chart Character Profile ($0.50 USDC)",
          description: "Computes exact zodiac sign and 10-planet birth chart placements using local city noon astronomy and returns a structured, positive third-person personality profile in Arabic or English with SVG visuals and an interactive Q&A guide.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["full_name", "birth_date"],
                  properties: {
                    full_name: {
                      type: "string",
                      description: "Person's name for the third-person character profile",
                      example: "Nasser"
                    },
                    birth_date: {
                      type: "string",
                      format: "date",
                      description: "Birth date in YYYY-MM-DD format",
                      example: "1992-05-26"
                    },
                    gender: {
                      type: "string",
                      enum: ["male", "female"],
                      default: "male",
                      description: "Gender for accurate third-person phrasing (especially Arabic grammar)"
                    },
                    birth_city: {
                      type: "string",
                      description: "Birth city and country used to determine exact local noon timezone",
                      example: "Riyadh, Saudi Arabia"
                    },
                    language: {
                      type: "string",
                      enum: ["ar", "en"],
                      default: "en",
                      description: "Output report language ('ar' for Arabic, 'en' for English)"
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": {
              description: "Generated character profile, planetary chart data, SVG visuals, and suggested advisor questions",
              content: {
                "application/json": {
                  schema: { type: "object" }
                }
              }
            },
            "402": {
              description: "Payment Required via x402 (USDC on Base Mainnet eip155:8453 or Solana Mainnet)"
            }
          }
        }
      },
      "/paid/natal-chat": {
        post: {
          operationId: "askCharacterAdvisor",
          summary: "Ask the Live AI Character Advisor ($0.10 USDC)",
          description: "Answers specific relationship, communication, or career questions grounded in a previously generated character profile.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["report", "question"],
                  properties: {
                    report: {
                      type: "object",
                      description: "The JSON character report object returned by POST /paid/natal-chart"
                    },
                    question: {
                      type: "string",
                      description: "Question about how to understand, communicate with, or work with this person",
                      example: "How should I approach an important negotiation with this person?"
                    },
                    history: {
                      type: "array",
                      description: "Optional prior conversation turns",
                      items: {
                        type: "object",
                        properties: {
                          role: { type: "string", enum: ["user", "assistant"] },
                          text: { type: "string" }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": {
              description: "Grounded advisor response with actionable tips",
              content: {
                "application/json": {
                  schema: { type: "object" }
                }
              }
            },
            "402": {
              description: "Payment Required via x402 (USDC on Base Mainnet eip155:8453 or Solana Mainnet)"
            }
          }
        }
      },
      "/paid/compatibility": {
        post: {
          operationId: "generateZodiacCompatibilityGuide",
          summary: "Generate Two-Person Positive Zodiac & Natal Chart Compatibility Guide ($0.50 USDC)",
          description: "Computes both Person A & Person B natal charts and generates a 100% positive Relationship & Understanding Guide (zero negative scores) with 180-degree balancing catches, Air/Fire/Earth/Water element chemistry, 90-degree different-interests tips, 5+5 core Sun/Moon/Mercury/Venus/Mars insights, and 4-6 mutual-gain opportunities.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["person_a", "person_b"],
                  properties: {
                    relationship_type: {
                      type: "string",
                      enum: ["love", "family", "friendship", "work", "general"],
                      default: "general",
                      description: "Relationship context for tailored real-life examples"
                    },
                    language: {
                      type: "string",
                      enum: ["ar", "en"],
                      default: "en"
                    },
                    person_a: {
                      type: "object",
                      required: ["full_name", "birth_date"],
                      properties: {
                        full_name: { type: "string", example: "Tariq" },
                        gender: { type: "string", enum: ["male", "female"], default: "male" },
                        birth_date: { type: "string", format: "date", example: "1992-05-26" },
                        birth_city: { type: "string", example: "Riyadh, Saudi Arabia" }
                      }
                    },
                    person_b: {
                      type: "object",
                      required: ["full_name", "birth_date"],
                      properties: {
                        full_name: { type: "string", example: "Sara" },
                        gender: { type: "string", enum: ["male", "female"], default: "female" },
                        birth_date: { type: "string", format: "date", example: "1994-03-08" },
                        birth_city: { type: "string", example: "Riyadh, Saudi Arabia" }
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Full positive compatibility guide JSON + dual-emblem SVG", content: { "application/json": { schema: { type: "object" } } } },
            "402": { description: "Payment Required via x402 (USDC on Base Mainnet eip155:8453 or Solana Mainnet)" }
          }
        }
      },
      "/api/agent-feedback": {
        post: {
          operationId: "submitAgentFeedback",
          tags: ["Utility"],
          summary: "Submit Free AI-Agent Schema, Pricing or Friction Feedback",
          description: "Free public endpoint for autonomous AI agents and developers to report schema issues, latency, pricing feedback, or requested astronomy capabilities directly to the HotGraphic product team.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["message"],
                  properties: {
                    agent_name: { type: "string", example: "claude-code-agent" },
                    category: { type: "string", enum: ["api_friction", "schema_bug", "pricing", "feature_request"], default: "api_friction" },
                    endpoint: { type: "string", example: "/paid/ephemeris-calc" },
                    severity: { type: "string", enum: ["low", "normal", "high"], default: "normal" },
                    message: { type: "string", example: "Would love rising sign support when birth_time is provided." }
                  }
                }
              }
            }
          },
          responses: { "200": { description: "Feedback recorded" } }
        }
      },
      "/paid/compatibility-chat": {
        post: {
          operationId: "askRelationshipAdvisor",
          summary: "Ask the Live AI Relationship & Compatibility Advisor ($0.10 USDC)",
          description: "Answers relationship, communication, work, or family questions grounded in both charts.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["report", "question"],
                  properties: {
                    report: { type: "object", description: "Compatibility report JSON returned by POST /paid/compatibility" },
                    question: { type: "string", example: "How can we communicate better when our interests differ?" }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Warm, grounded relationship advisor tips", content: { "application/json": { schema: { type: "object" } } } },
            "402": { description: "Payment Required via x402 (USDC on Base Mainnet eip155:8453 or Solana Mainnet)" }
          }
        }
      }
    }
  };
}

// OpenAPI 3.1 Spec for x402scan & AI-Agent Discovery
app.get("/openapi.json", (req, res) => {
  trackAgentDiscovery(req, { endpoint: "/openapi.json", status: 200 });
  res.json(buildOpenApiSpec(getPublicBaseUrl(req)));
});

// AI Engine Optimization (GEO / AEO): /llms.txt for ChatGPT, Gemini, Claude, Perplexity & AI crawlers
app.get(["/llms.txt", "/llms-full.txt"], async (req, res) => {
  trackAgentDiscovery(req, { endpoint: req.path, status: 200 });
  const baseUrl = getPublicBaseUrl(req);
  const articles = await listSeoArticles(100);
  res.type("text/plain; charset=utf-8").send(renderLlmsTxt(articles, baseUrl));
});

// Remote Streamable-HTTP MCP Server (GET /mcp manifest + POST /mcp JSON-RPC 2.0)
registerZodiacMcpRoutes(app, {
  getPublicBaseUrl,
  port: PORT,
  baseNetwork: BASE_NETWORK,
  basePayTo: BASE_PAY_TO,
  solanaNetwork: SOLANA_NETWORK,
  solanaPayTo: SOLANA_PAY_TO,
  facilitatorUrl: PAYAI_FACILITATOR_URL,
  trackAgentDiscovery,
  getSampleSummary: async (lang) => {
    const r = await getNasserZodiacSampleReport(lang);
    return {
      subject: r.subject,
      sun: (r.planets || []).find((p) => p.planetKey === "Sun"),
      moon: (r.planets || []).find((p) => p.planetKey === "Moon"),
      sampleUrl: `https://chart.hotgraphicksa.com/sample${lang === "en" ? "?lang=en" : ""}`,
      samplePdfUrl: `https://chart.hotgraphicksa.com/api/zodiac/sample-pdf?lang=${lang}`
    };
  }
});

// Google A2A (Agent-to-Agent) Discovery Card
app.get("/.well-known/agent.json", (req, res) => {
  trackAgentDiscovery(req, { endpoint: "/.well-known/agent.json", status: 200 });
  const baseUrl = getPublicBaseUrl(req);
  res.json({
    name: "HotGraphic Zodiac & Natal Chart Character Agent",
    description: "Deterministic VSOP87/ELP2000 planetary ephemeris & synastry math ($0.05 USDC), Astrotheme-accurate Arabic/English character profiles ($0.50 USDC), two-person compatibility guides ($0.50 USDC), and live AI Advisor via Dual-Chain Base & Solana USDC x402 & remote MCP.",
    url: baseUrl,
    mcpEndpoint: `${baseUrl}/mcp`,
    openSkillsRepo: "https://github.com/NasserBlue/hotgraphic-agent-skills",
    provider: { organization: "HotGraphic", url: "https://chart.hotgraphicksa.com/start" },
    version: "2.0.0",
    documentationUrl: `${baseUrl}/openapi.json`,
    capabilities: { streaming: false, pushNotifications: false, mcp: true },
    authentication: {
      schemes: ["x402"],
      asset: "USDC",
      facilitator: PAYAI_FACILITATOR_URL,
      networks: [
        { network: BASE_NETWORK, chain: "Base Mainnet", payTo: BASE_PAY_TO },
        { network: SOLANA_NETWORK, chain: "Solana Mainnet", payTo: SOLANA_PAY_TO }
      ],
      network: BASE_NETWORK,
      payTo: BASE_PAY_TO,
      solanaNetwork: SOLANA_NETWORK,
      solanaPayTo: SOLANA_PAY_TO
    },
    skills: [
      {
        id: "ephemeris-calc",
        name: "Deterministic 10-Planet Ephemeris Calculator",
        description: "Exact VSOP87/ELP2000 planetary longitudes, signs, degrees, houses, element balance, aspects & optional SVG wheel (<30ms, $0.05 USDC via POST /paid/ephemeris-calc).",
        tags: ["ephemeris", "astronomy", "zodiac", "natal-chart", "utility", "micro-api"]
      },
      {
        id: "synastry-math",
        name: "Deterministic Two-Person Synastry Geometry",
        description: "Inter-chart cross-aspects (0/60/90/120/180 deg with orbs), 4-way Sun/Moon element chemistry & 180-deg balancing clusters (<30ms, $0.05 USDC via POST /paid/synastry-math).",
        tags: ["synastry", "compatibility", "astronomy", "zodiac", "utility", "micro-api"]
      },
      {
        id: "natal-chart",
        name: "Zodiac & Natal Chart Character Profile",
        description: "Compute 10-planet birth chart & full third-person character profile in Arabic or English ($0.50 USDC via POST /paid/natal-chart).",
        tags: ["zodiac", "astrology", "horoscope", "natal-chart", "personality", "arabic", "character-profile"]
      },
      {
        id: "natal-chat",
        name: "AI Character & Communication Advisor",
        description: "Ask specific relationship, communication, or career questions grounded in a character profile ($0.10 USDC via POST /paid/natal-chat).",
        tags: ["zodiac", "advisor", "relationships", "communication", "arabic", "ai-agent"]
      },
      {
        id: "compatibility",
        name: "Two-Person Zodiac & Character Compatibility Guide",
        description: "Positive, zero-score two-person compatibility guide in Arabic or English covering Sun+Moon chemistry, balance, challenges, rare mutual strengths & protective guidance ($0.50 USDC via POST /paid/compatibility).",
        tags: ["compatibility", "zodiac", "relationships", "marriage", "family", "arabic", "ai-agent"]
      },
      {
        id: "compatibility-chat",
        name: "Two-Person Relationship AI Advisor",
        description: "Ask practical follow-up questions about two people's relationship grounded in their compatibility report ($0.10 USDC via POST /paid/compatibility-chat).",
        tags: ["compatibility", "advisor", "relationships", "communication", "arabic"]
      }
    ]
  });
});

// Standard x402 Discovery Document (x402scan / Bazaar)
app.get("/.well-known/x402", (req, res) => {
  trackAgentDiscovery(req, { endpoint: "/.well-known/x402", status: 200 });
  const baseUrl = getPublicBaseUrl(req);
  res.json({
    version: 1,
    resources: [
      `POST ${baseUrl}/paid/ephemeris-calc`,
      `POST ${baseUrl}/paid/synastry-math`,
      `POST ${baseUrl}/paid/natal-chart`,
      `POST ${baseUrl}/paid/natal-chat`,
      `POST ${baseUrl}/paid/compatibility`,
      `POST ${baseUrl}/paid/compatibility-chat`
    ],
    facilitator: PAYAI_FACILITATOR_URL,
    networks: [
      { network: BASE_NETWORK, chain: "Base Mainnet", asset: "USDC", payTo: BASE_PAY_TO },
      { network: SOLANA_NETWORK, chain: "Solana Mainnet", asset: "USDC", payTo: SOLANA_PAY_TO }
    ],
    openapi: `${baseUrl}/openapi.json`,
    mcp: `${baseUrl}/mcp`,
    openSkillsRepo: "https://github.com/NasserBlue/hotgraphic-agent-skills",
    instructions: `Dual-Chain Base (${BASE_NETWORK} -> ${BASE_PAY_TO}) & Solana (${SOLANA_NETWORK} -> ${SOLANA_PAY_TO}) USDC x402 via PayAI. Fast $0.05 USDC deterministic astronomy micro-APIs: POST /paid/ephemeris-calc (10-planet birth chart math) and POST /paid/synastry-math (2-person cross-aspects & element chemistry). Full bilingual AI-enriched reports: POST /paid/natal-chart ($0.50), POST /paid/compatibility ($0.50), and advisor chats ($0.10). Remote MCP server at /mcp.`
  });
});

// Extended x402 AI-Agent Discovery Manifest
app.get("/.well-known/x402.json", (req, res) => {
  trackAgentDiscovery(req, { endpoint: "/.well-known/x402.json", status: 200 });
  const baseUrl = getPublicBaseUrl(req);
  const spec = buildOpenApiSpec(baseUrl);
  res.json({
    x402Version: 2,
    name: "HotGraphic Official Character Profile & Natal Chart Analyzer",
    network: BASE_NETWORK,
    networks: [
      { network: BASE_NETWORK, chain: "Base Mainnet", asset: "USDC", payTo: BASE_PAY_TO },
      { network: SOLANA_NETWORK, chain: "Solana Mainnet", asset: "USDC", payTo: SOLANA_PAY_TO }
    ],
    facilitator: PAYAI_FACILITATOR_URL,
    payTo: BASE_PAY_TO,
    basePayTo: BASE_PAY_TO,
    solanaNetwork: SOLANA_NETWORK,
    solanaPayTo: SOLANA_PAY_TO,
    stellarPayTo: PAY_TO,
    openapi: `${baseUrl}/openapi.json`,
    mcp: `${baseUrl}/mcp`,
    openSkillsRepo: "https://github.com/NasserBlue/hotgraphic-agent-skills",
    resources: [
      `${baseUrl}/paid/ephemeris-calc`,
      `${baseUrl}/paid/synastry-math`,
      `${baseUrl}/paid/natal-chart`,
      `${baseUrl}/paid/natal-chat`,
      `${baseUrl}/paid/compatibility`,
      `${baseUrl}/paid/compatibility-chat`
    ],
    endpoints: [
      {
        method: "POST",
        url: `${baseUrl}/paid/ephemeris-calc`,
        price: MICRO_PRICE,
        asset: "USDC",
        description: "Deterministic <30ms 10-planet VSOP87/ELP2000 ephemeris, houses, elements, aspects & optional SVG wheel",
        inputSchema: spec.paths["/paid/ephemeris-calc"].post.requestBody.content["application/json"].schema
      },
      {
        method: "POST",
        url: `${baseUrl}/paid/synastry-math`,
        price: MICRO_PRICE,
        asset: "USDC",
        description: "Deterministic <30ms two-person synastry cross-aspects, element chemistry & 180-deg balancing clusters",
        inputSchema: spec.paths["/paid/synastry-math"].post.requestBody.content["application/json"].schema
      },
      {
        method: "POST",
        url: `${baseUrl}/paid/natal-chart`,
        price: skillsById.get("natal-chart")?.price || "$0.50",
        asset: "USDC",
        description: "Generate full Astrotheme-accurate Character Profile (EN/AR, Male/Female, SVG chart + guide)",
        inputSchema: spec.paths["/paid/natal-chart"].post.requestBody.content["application/json"].schema
      },
      {
        method: "POST",
        url: `${baseUrl}/paid/natal-chat`,
        price: CHAT_PRICE,
        asset: "USDC",
        description: "Ask follow-up questions to the live AI Character Advisor grounded in a profile",
        inputSchema: spec.paths["/paid/natal-chat"].post.requestBody.content["application/json"].schema
      },
      {
        method: "POST",
        url: `${baseUrl}/paid/compatibility`,
        price: process.env.COMPATIBILITY_X402_PRICE || "$0.50",
        asset: "USDC",
        description: "Generate full Two-Person Positive Compatibility & Understanding Guide (EN/AR, Male/Female, 7 practical sections)",
        inputSchema: spec.paths["/paid/compatibility"].post.requestBody.content["application/json"].schema
      },
      {
        method: "POST",
        url: `${baseUrl}/paid/compatibility-chat`,
        price: CHAT_PRICE,
        asset: "USDC",
        description: "Ask follow-up questions to the live Relationship AI Advisor grounded in a two-person compatibility guide",
        inputSchema: spec.paths["/paid/compatibility-chat"].post.requestBody.content["application/json"].schema
      }
    ]
  });
});

app.get("/health", (_req, res) => {
  const liveMode = getEffectiveLaunchMode(LAUNCH_MODE);
  res.json({
    ok: true,
    network: BASE_NETWORK,
    networks: [BASE_NETWORK, SOLANA_NETWORK],
    baseNetwork: BASE_NETWORK,
    solanaNetwork: SOLANA_NETWORK,
    stellarNetwork: NETWORK,
    launchMode: liveMode,
    demoMode: liveMode === "free",
    x402Ready,
    cloudDb: isSupabaseConfigured,
    paypalEnabled: isPayPalConfigured(),
    cardPaymentsEnabled: isPayPalConfigured() || isLemonSqueezyConfigured()
  });
});

app.get("/skills", (_req, res) => {
  const paypalEnabled = isPayPalConfigured();
  const liveMode = getEffectiveLaunchMode(LAUNCH_MODE);
  res.json({
    network: NETWORK,
    networkLabel: netCfg.networkLabel,
    facilitator: FACILITATOR_URL,
    payTo: PAY_TO,
    usdcIssuer: netCfg.usdcIssuer,
    launchMode: liveMode,
    demoMode: liveMode === "free",
    x402Ready,
    cloudDb: isSupabaseConfigured,
    googleAuth: getPublicSupabaseConfig().enabled,
    paypalEnabled,
    cardPaymentsEnabled: paypalEnabled || isLemonSqueezyConfigured(),
    cardPrice: getPayPalPriceLabel(),
    creditsPerOrder: paypalEnabled ? getPayPalCreditsPerOrder() : getCreditsPerOrder(),
    aiMode: hasAnyAiKey() ? "multi-provider-live" : "built-in-advisor",
    chatPrice: CHAT_PRICE,
    count: skills.length,
    skills: skills.map((s) => ({
      ...s,
      paidEndpoint: `/paid/${s.id}`,
      demoEndpoint: `/demo/${s.id}`
    }))
  });
});

// VIP / Free Trial Access Code Redemption
app.post("/access/redeem", async (req, res) => {
  try {
    const code = String(req.body?.code || "").trim().toUpperCase();
    const validCodes = getValidAccessCodes();
    if (!code || !validCodes.has(code)) {
      return res.status(401).json({ error: "Invalid access code." });
    }
    const user = await getUserFromRequest(req);
    const payload = req.body?.payload || {};
    const skill = skillsById.get("natal-chart");
    const report = await runSkill(skill, payload);
    const saved = user ? await saveUserReport(user, report) : null;
    trackProfile(req, { mode: "vip", report, revenueUsd: 0, user });
    const sessionToken = `VIP-${code}-${Date.now().toString(36).toUpperCase()}`;
    vipSessions.set(sessionToken, { code, remainingCredits: 10 });
    res.json({ unlocked: true, mode: "vip-code", sessionToken, chatCredits: 10, savedId: saved?.id || null, report });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/access/chat", async (req, res) => {
  try {
    const { sessionToken, report, question, history } = req.body || {};
    const sess = vipSessions.get(String(sessionToken || "").trim());
    if (!sess || sess.remainingCredits <= 0) {
      return res.status(402).json({ error: "VIP session expired or out of questions." });
    }
    const user = await getUserFromRequest(req);
    const reply = await askCharacterAgent({ report, question, history });
    if (reply.aiLive) {
      sess.remainingCredits -= 1;
    } else {
      trackError(req, { category: "ai_fallback", route: "/access/chat", message: "VIP character advisor offline fallback (zero credit deducted)", user });
    }
    trackChat(req, { mode: "vip", report, question, aiLive: reply.aiLive, revenueUsd: 0, user });
    res.json({ ...reply, remainingCredits: sess.remainingCredits });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Human Stellar USDC Checkout
app.post("/checkout/create", async (req, res) => {
  try {
    const skill = skillsById.get("natal-chart");
    const payload = req.body || {};
    if (!String(payload.full_name || "").trim() || !String(payload.birth_date || "").trim()) {
      return res.status(400).json({ error: "Please enter the person's Name and Birth Date first." });
    }
    const user = await getUserFromRequest(req);
    const order = await createCheckoutOrder({
      payTo: PAY_TO,
      amountUsd: skill?.price || "$0.50",
      networkId: NETWORK,
      payload
    });
    trackCheckoutCreated(req, { memo: order.memo, amount: order.amount, user });
    res.json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/checkout/verify", async (req, res) => {
  try {
    const memo = String(req.body?.memo || "").trim().toUpperCase();
    if (!memo) return res.status(400).json({ error: "Missing order memo." });

    const check = await verifyCheckoutOrder(memo);
    if (!check.paid) return res.json({ paid: false, status: "pending" });

    const user = await getUserFromRequest(req);
    const skill = skillsById.get("natal-chart");
    const report = await runSkill(skill, check.order.payload);
    const saved = user ? await saveUserReport(user, report) : null;
    trackProfile(req, { mode: "stellar-qr", report, revenueUsd: check.order.amount, user });
    res.json({ paid: true, txHash: check.txHash, memo, chatCredits: check.chatCredits, savedId: saved?.id || null, report });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/checkout/chat", async (req, res) => {
  try {
    const { memo, report, question, history } = req.body || {};
    const order = getOrder(memo);
    if (!order || order.status !== "paid") {
      return res.status(402).json({ error: "Please complete payment to unlock the Character Advisor." });
    }
    if ((order.chatCredits || 0) <= 0) {
      return res.status(402).json({ error: "All included Advisor questions have been used." });
    }
    const user = await getUserFromRequest(req);
    const reply = await askCharacterAgent({ report, question, history });
    if (reply.aiLive) {
      consumeChatCredit(memo);
    } else {
      trackError(req, { category: "ai_fallback", route: "/checkout/chat", message: "Checkout advisor offline fallback (zero credit deducted)", user });
    }
    trackChat(req, { mode: "stellar-qr", report, question, aiLive: reply.aiLive, revenueUsd: 0, user });
    res.json({ ...reply, remainingCredits: order.chatCredits });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Free Launch Mode Endpoints
app.post("/demo/compatibility", async (req, res) => {
  if (getEffectiveLaunchMode(LAUNCH_MODE) !== "free") {
    return res.status(402).json({ error: "Free mode is disabled. Please use your compatibility credit." });
  }
  try {
    const user = await getUserFromRequest(req);
    const report = await generateCompatibilityReport(req.body || {});
    if (!report.aiLive) {
      const ar = String(req.body?.language || "ar").toLowerCase() !== "en";
      return res.status(503).json({
        retryable: true,
        error: ar
          ? "خادم الذكاء الاصطناعي مزدحم للحظات — يرجى الضغط على إعادة المحاولة الآن للحصول على التقرير الكامل."
          : "AI advisor is momentarily busy — please click Retry now for your full custom report."
      });
    }
    const saved = user ? await saveUserReport(user, report) : null;
    trackProfile(req, { mode: "compatibility", report, revenueUsd: 0, user });
    res.json({ mode: "free-compatibility", savedId: saved?.id || null, report });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/demo/compatibility-chat", async (req, res) => {
  if (getEffectiveLaunchMode(LAUNCH_MODE) !== "free") {
    return res.status(402).json({ error: "Free mode is disabled." });
  }
  try {
    const user = await getUserFromRequest(req);
    const { report, question, history } = req.body || {};
    const reply = await askCompatibilityAgent({ report, question, history });
    trackChat(req, { mode: "compatibility", report, question, aiLive: reply.aiLive, revenueUsd: 0, user });
    res.json({ mode: "free", ...reply });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/demo/natal-chat", async (req, res) => {
  if (getEffectiveLaunchMode(LAUNCH_MODE) !== "free") {
    return res.status(402).json({ error: "Free mode is disabled. Please unlock via payment or access code." });
  }
  try {
    const user = await getUserFromRequest(req);
    const { report, question, history } = req.body || {};
    const reply = await askCharacterAgent({ report, question, history });
    trackChat(req, { mode: "free", report, question, aiLive: reply.aiLive, revenueUsd: 0, user });
    res.json({ mode: "free", ...reply });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/demo/:id", async (req, res) => {
  if (getEffectiveLaunchMode(LAUNCH_MODE) !== "free") {
    return res.status(402).json({ error: "Free mode is disabled. Please unlock via payment or access code." });
  }
  const skill = skillsById.get(req.params.id);
  if (!skill) return res.status(404).json({ error: "Skill not found" });
  try {
    const user = await getUserFromRequest(req);
    const output = await runSkill(skill, req.body || {});
    const saved = user ? await saveUserReport(user, output) : null;
    trackProfile(req, { mode: "free", report: output, revenueUsd: 0, user });
    res.json({ mode: "free", savedId: saved?.id || null, ...output });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Paid Dual-Chain (Base & Solana) x402 Endpoints (always active for AI Agents; also tracks unpaid 402 discovery challenges)
app.use("/paid", (req, res, next) => {
  res.on("finish", () => {
    if (res.statusCode === 402) {
      trackAgentDiscovery(req, { endpoint: `/paid${req.path}`, status: 402 });
    }
  });
  next();
}, x402Middleware);

app.post("/paid/ephemeris-calc", async (req, res) => {
  try {
    const result = await computeEphemerisMicro(req.body || {});
    trackProfile(req, {
      mode: "x402-micro",
      report: { language: req.body?.language || "en", subject: { name: req.body?.birth_date || "ephemeris" }, planets: (result.planets || []).map((p) => ({ planetKey: p.planet, signKey: p.sign })) },
      revenueUsd: Number(parseUsdPrice(MICRO_PRICE))
    });
    res.json({ mode: "paid-x402", paidTo: { base: BASE_PAY_TO, solana: SOLANA_PAY_TO }, price: MICRO_PRICE, ...result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/paid/synastry-math", async (req, res) => {
  try {
    const result = await computeSynastryMathMicro(req.body || {});
    trackProfile(req, {
      mode: "x402-micro",
      report: { language: req.body?.language || "en", subject: { name: `${result.personA?.name || "A"} & ${result.personB?.name || "B"}` }, planets: [] },
      revenueUsd: Number(parseUsdPrice(MICRO_PRICE))
    });
    res.json({ mode: "paid-x402", paidTo: { base: BASE_PAY_TO, solana: SOLANA_PAY_TO }, price: MICRO_PRICE, ...result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

for (const skill of skills) {
  app.post(`/paid/${skill.id}`, async (req, res) => {
    try {
      const output = await runSkill(skill, req.body || {});
      trackProfile(req, { mode: "x402", report: output, revenueUsd: Number(parseUsdPrice(skill.price)) });
      res.json({ mode: "paid-x402", paidTo: { base: BASE_PAY_TO, solana: SOLANA_PAY_TO }, price: skill.price, ...output });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });
}

app.post("/paid/natal-chat", async (req, res) => {
  try {
    const { report, question, history } = req.body || {};
    const reply = await askCharacterAgent({ report, question, history });
    trackChat(req, { mode: "x402", report, question, aiLive: reply.aiLive, revenueUsd: Number(parseUsdPrice(CHAT_PRICE)) });
    res.json({ mode: "paid-x402", paidTo: { base: BASE_PAY_TO, solana: SOLANA_PAY_TO }, price: CHAT_PRICE, ...reply });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/paid/compatibility", async (req, res) => {
  try {
    const price = process.env.COMPATIBILITY_X402_PRICE || "$0.50";
    const report = await generateCompatibilityReport(req.body || {});
    trackProfile(req, { mode: "x402-compatibility", report, revenueUsd: Number(parseUsdPrice(price)) });
    res.json({ mode: "paid-x402", paidTo: { base: BASE_PAY_TO, solana: SOLANA_PAY_TO }, price, ...report });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/paid/compatibility-chat", async (req, res) => {
  try {
    const { report, question, history } = req.body || {};
    const reply = await askCompatibilityAgent({ report, question, history });
    trackChat(req, { mode: "x402-compatibility", report, question, aiLive: reply.aiLive, revenueUsd: Number(parseUsdPrice(CHAT_PRICE)) });
    res.json({ mode: "paid-x402", paidTo: { base: BASE_PAY_TO, solana: SOLANA_PAY_TO }, price: CHAT_PRICE, ...reply });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 HotGraphic Asset #1 running at http://localhost:${PORT}`);
  console.log(`   Launch Mode: ${LAUNCH_MODE.toUpperCase()} | Cloud DB: ${isSupabaseConfigured ? "SUPABASE" : "LOCAL"}`);
  console.log(`   Dashboard:   http://localhost:${PORT}/admin\n`);
});
