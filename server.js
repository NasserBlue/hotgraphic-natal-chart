import "dotenv/config";
import fs from "fs";
import path from "path";
import express from "express";
import { fileURLToPath } from "url";
import { paymentMiddlewareFromConfig } from "@x402/express";
import { HTTPFacilitatorClient } from "@x402/core/server";
import { ExactStellarScheme } from "@x402/stellar/exact/server";
import { Keypair, StrKey } from "@stellar/stellar-sdk";
import { runSkill } from "./engine.js";
import { askCharacterAgent } from "./natal-agent.js";
import {
  consumeChatCredit,
  createCheckoutOrder,
  getNetworkConfig,
  getOrder,
  verifyCheckoutOrder
} from "./checkout.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILLS_DIR = path.join(__dirname, "skills");
const PUBLIC_DIR = path.join(__dirname, "public");

const PORT = Number(process.env.PORT || 3001);
const NETWORK = process.env.STELLAR_NETWORK || "stellar:testnet";
const FACILITATOR_URL = process.env.FACILITATOR_URL || (
  NETWORK === "stellar:pubnet"
    ? "https://channels.openzeppelin.com/x402"
    : "https://x402.org/facilitator"
);
const CHAT_PRICE = process.env.NATAL_CHAT_PRICE || "$0.10";
// Set DEMO_MODE=false in production so users MUST pay USDC (or enter a VIP ACCESS_CODE)
const DEMO_MODE = String(process.env.DEMO_MODE ?? "true").toLowerCase() !== "false";

function getValidAccessCodes() {
  return new Set(
    String(process.env.ACCESS_CODES || "")
      .split(",")
      .map((c) => c.trim().toUpperCase())
      .filter(Boolean)
  );
}

const vipSessions = new Map(); // token -> { code, remainingCredits }

function resolveRecipient() {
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

// Configure Stellar x402 facilitator for AI Agents
const needsOzKey = FACILITATOR_URL.includes("channels.openzeppelin.com");
const hasOzKey = Boolean(process.env.OZ_API_KEY?.trim());
const x402Ready = Boolean(PAY_TO) && (!needsOzKey || hasOzKey);

const facilitatorConfig = { url: FACILITATOR_URL };
if (hasOzKey) {
  facilitatorConfig.createAuthHeaders = async () => {
    const h = { Authorization: `Bearer ${process.env.OZ_API_KEY.trim()}` };
    return { verify: h, settle: h, supported: h };
  };
}
const facilitator = new HTTPFacilitatorClient(facilitatorConfig);

const PAID_ROUTES = {};
for (const skill of skills) {
  PAID_ROUTES[`POST /${skill.id}`] = {
    accepts: {
      scheme: "exact",
      price: skill.price,
      network: NETWORK,
      payTo: PAY_TO
    },
    description: `${skill.title} — ${skill.description}`
  };
}
PAID_ROUTES["POST /natal-chat"] = {
  accepts: {
    scheme: "exact",
    price: CHAT_PRICE,
    network: NETWORK,
    payTo: PAY_TO
  },
  description: "Ask follow-up questions to the Character Profile Advisor Agent"
};

let x402Middleware;
if (x402Ready) {
  x402Middleware = paymentMiddlewareFromConfig(
    PAID_ROUTES,
    facilitator,
    [{ network: NETWORK, server: new ExactStellarScheme() }],
    { appName: "Stellar Skill Factory", testnet: NETWORK === "stellar:testnet" }
  );
} else {
  console.warn("x402 /paid routes paused (missing STELLAR_RECIPIENT or OZ_API_KEY for OZ Channels). Human Stellar USDC checkout still works!");
  x402Middleware = (_req, res) => {
    res.status(503).json({
      error: "x402 agent middleware unavailable — configure STELLAR_RECIPIENT (and OZ_API_KEY for Mainnet OZ Channels) in .env"
    });
  };
}

const app = express();
app.use(express.json({ limit: "2mb" }));

// CORS + x402 headers so Salla embeds and external AI agents work cleanly
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-PAYMENT, PAYMENT-SIGNATURE, Authorization");
  res.setHeader("Access-Control-Expose-Headers", "PAYMENT-REQUIRED, X-PAYMENT-REQUIRED, PAYMENT-RESPONSE");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use(express.static(PUBLIC_DIR));

// Standard x402 AI-Agent Discovery Manifest (lets AI agents find and pay your Stellar skill automatically)
app.get("/.well-known/x402.json", (req, res) => {
  const baseUrl = `${req.protocol}://${req.get("host")}`;
  res.json({
    x402Version: 2,
    name: "Official Personal Character & Natal Chart Analyzer",
    network: NETWORK,
    facilitator: FACILITATOR_URL,
    payTo: PAY_TO,
    endpoints: [
      {
        method: "POST",
        url: `${baseUrl}/paid/natal-chart`,
        price: skillsById.get("natal-chart")?.price || "$0.50",
        asset: "USDC",
        description: "Generate full Astrotheme-accurate Character Profile (EN/AR, Male/Female, SVG chart + guide)"
      },
      {
        method: "POST",
        url: `${baseUrl}/paid/natal-chat`,
        price: CHAT_PRICE,
        asset: "USDC",
        description: "Ask follow-up questions to the live AI Character Advisor grounded in a profile"
      }
    ]
  });
});

// VIP / Free Trial / Salla Buyer Access Code Redemption (works even when DEMO_MODE=false!)
app.post("/access/redeem", async (req, res) => {
  try {
    const code = String(req.body?.code || "").trim().toUpperCase();
    const validCodes = getValidAccessCodes();
    if (!code || !validCodes.has(code)) {
      return res.status(401).json({ error: "Invalid access code. Please check your code or pay via Stellar USDC." });
    }
    const payload = req.body?.payload || {};
    const skill = skillsById.get("natal-chart");
    const report = await runSkill(skill, payload);
    const sessionToken = `VIP-${code}-${Date.now().toString(36).toUpperCase()}`;
    vipSessions.set(sessionToken, { code, remainingCredits: 10 });
    res.json({
      unlocked: true,
      mode: "vip-code",
      sessionToken,
      chatCredits: 10,
      report
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/access/chat", async (req, res) => {
  try {
    const { sessionToken, report, question, history } = req.body || {};
    const sess = vipSessions.get(String(sessionToken || "").trim());
    if (!sess || sess.remainingCredits <= 0) {
      return res.status(402).json({ error: "VIP trial session expired or out of questions." });
    }
    sess.remainingCredits -= 1;
    const reply = await askCharacterAgent({ report, question, history });
    res.json({ ...reply, remainingCredits: sess.remainingCredits });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Health check for Render / Railway / Fly.io
app.get("/health", (_req, res) => {
  res.json({ ok: true, network: NETWORK, demoMode: DEMO_MODE, x402Ready });
});

// 1. Public discovery endpoint (for humans & AI agents)
app.get("/skills", (_req, res) => {
  res.json({
    network: NETWORK,
    networkLabel: netCfg.networkLabel,
    facilitator: FACILITATOR_URL,
    payTo: PAY_TO,
    usdcIssuer: netCfg.usdcIssuer,
    demoMode: DEMO_MODE,
    x402Ready,
    aiMode: process.env.GEMINI_API_KEY?.trim() ? "gemini-live" : "built-in-advisor",
    chatPrice: CHAT_PRICE,
    count: skills.length,
    skills: skills.map((s) => ({
      ...s,
      paidEndpoint: `/paid/${s.id}`,
      demoEndpoint: `/demo/${s.id}`
    }))
  });
});

// 2. Human Stellar USDC Checkout (works with Lobstr, Freighter, Beans, Vibrant, Solar)
app.post("/checkout/create", async (req, res) => {
  try {
    const skill = skillsById.get("natal-chart");
    const payload = req.body || {};
    if (!String(payload.full_name || "").trim() || !String(payload.birth_date || "").trim()) {
      return res.status(400).json({ error: "Please enter Name and Birth Date first." });
    }
    const order = await createCheckoutOrder({
      payTo: PAY_TO,
      amountUsd: skill?.price || "$0.50",
      networkId: NETWORK,
      payload
    });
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
    if (!check.paid) {
      return res.json({ paid: false, status: "pending" });
    }

    const skill = skillsById.get("natal-chart");
    const report = await runSkill(skill, check.order.payload);
    res.json({
      paid: true,
      txHash: check.txHash,
      memo,
      chatCredits: check.chatCredits,
      report
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/checkout/chat", async (req, res) => {
  try {
    const { memo, report, question, history } = req.body || {};
    const order = getOrder(memo);
    if (!order || order.status !== "paid") {
      return res.status(402).json({ error: "Please complete your Stellar USDC payment to unlock the Character Advisor." });
    }
    if (!consumeChatCredit(memo)) {
      return res.status(402).json({ error: "Your 5 included Advisor questions are used. Start a new order or call /paid/natal-chat via x402." });
    }
    const reply = await askCharacterAgent({ report, question, history });
    res.json({ ...reply, remainingCredits: order.chatCredits });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 3. Local Free Preview Endpoints (automatically locked when DEMO_MODE=false in production!)
app.post("/demo/natal-chat", async (req, res) => {
  if (!DEMO_MODE) {
    return res.status(402).json({ error: "Free demo is disabled in production. Use /checkout/chat or /paid/natal-chat." });
  }
  try {
    const reply = await askCharacterAgent(req.body || {});
    res.json({ mode: "free-demo", ...reply });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/demo/:id", async (req, res) => {
  if (!DEMO_MODE) {
    return res.status(402).json({ error: "Free demo is disabled in production. Please complete Stellar USDC checkout or pay via x402." });
  }
  const skill = skillsById.get(req.params.id);
  if (!skill) return res.status(404).json({ error: "Skill not found" });
  try {
    const output = await runSkill(skill, req.body || {});
    res.json({ mode: "free-demo", ...output });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 4. Paid Stellar x402 Endpoints (for AI Agents)
app.use("/paid", x402Middleware);

for (const skill of skills) {
  app.post(`/paid/${skill.id}`, async (req, res) => {
    try {
      const output = await runSkill(skill, req.body || {});
      res.json({ mode: "paid-x402", paidTo: PAY_TO, price: skill.price, ...output });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });
}

app.post("/paid/natal-chat", async (req, res) => {
  try {
    const reply = await askCharacterAgent(req.body || {});
    res.json({ mode: "paid-x402", paidTo: PAY_TO, price: CHAT_PRICE, ...reply });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 Stellar Skill Factory running at http://localhost:${PORT}`);
  console.log(`   Mode:        ${DEMO_MODE ? "LOCAL DEMO + PAID" : "PRODUCTION (PAYWALL LOCKED)"}`);
  console.log(`   Network:     ${netCfg.networkLabel} (${NETWORK})`);
  console.log(`   Pay-To:      ${PAY_TO || "(not set)"}`);
  console.log(`   Human Pay:   POST /checkout/create + /checkout/verify (Stellar USDC QR)`);
  console.log(`   Agent x402:  POST /paid/natal-chart ($0.50) + /paid/natal-chat (${CHAT_PRICE})\n`);
});
