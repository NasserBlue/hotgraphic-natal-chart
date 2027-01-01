/**
 * HotGraphic Zodiac — Publication-Grade Server-Side Executive A4 PDF Generator
 * Uses headless Chromium (system Chromium in Railway Docker, local Chrome/Edge on Windows/Mac)
 * to generate crisp, compact, balanced A4 PDFs for BOTH:
 *  1) Single Character Profile & Natal Chart Report
 *  2) Two-Person Positive Compatibility & Understanding Guide
 *
 * Follows HotGraphic PDF Best Practices:
 *  - Embedded self-hosted Janna LT (Arabic RTL) + Basic Sans Heavy / Basic Sans (English LTR)
 *  - Light, printer-friendly editorial cover banner (zero heavy dark-ink cover waste)
 *  - Compact per-page density with zero split cards, zero orphan headings, repeating table headers
 *  - Monochrome inline SVG icons (zero emoji tofu) + vector SVG natal wheel / dual emblem + real QR code
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import puppeteer from "puppeteer-core";
import QRCode from "qrcode";

const __pdfDirname = path.dirname(fileURLToPath(import.meta.url));
let CACHED_EMBEDDED_FONT_CSS = null;
const SAMPLE_PDF_CACHE = new Map();

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function asList(v) {
  if (Array.isArray(v)) return v.filter((x) => x !== null && x !== undefined && String(x).trim() !== "");
  if (typeof v === "string" && v.trim()) {
    return v
      .split(/\r?\n|•/)
      .map((s) => s.replace(/^[-*•\s]+/, "").trim())
      .filter(Boolean);
  }
  return [];
}

function sanitizeInlineSvg(raw) {
  const s = String(raw || "").trim();
  if (!s || !/^<svg[\s>]/i.test(s) || !/<\/svg>\s*$/i.test(s)) return "";
  if (/<(script|iframe|object|embed|foreignObject|link|meta|style)\b/i.test(s)) return "";
  if (/\son[a-z]+\s*=/i.test(s)) return "";
  if (/(?:javascript|vbscript|data\s*:\s*text\/html)/i.test(s)) return "";
  if (/\b(?:href|xlink:href|src)\s*=\s*["']\s*(?:https?:|\/\/)/i.test(s)) return "";
  return s;
}

let activePdfRenders = 0;
const MAX_CONCURRENT_PDF_RENDERS = 3;

function getBrandFontFaceCss() {
  if (CACHED_EMBEDDED_FONT_CSS !== null) return CACHED_EMBEDDED_FONT_CSS;
  const fontsDir = path.join(__pdfDirname, "public", "fonts");
  const defs = [
    { family: "Janna LT", file: "Janna-LT-Regular.ttf", weight: "400 600" },
    { family: "Janna LT", file: "Janna-LT-Bold.ttf", weight: "700 800" },
    { family: "Basic Sans", file: "Basic-Sans-Regular.ttf", weight: "400 600" },
    { family: "Basic Sans Heavy", file: "Basic-Sans-Heavy.ttf", weight: "700 900" }
  ];
  const rules = [];
  for (const d of defs) {
    try {
      const fullPath = path.join(fontsDir, d.file);
      if (fs.existsSync(fullPath)) {
        const b64 = fs.readFileSync(fullPath).toString("base64");
        rules.push(
          `@font-face { font-family: "${d.family}"; src: url("data:font/ttf;base64,${b64}") format("truetype"); font-weight: ${d.weight}; font-style: normal; font-display: block; }`
        );
      }
    } catch {
      // Non-fatal fallback
    }
  }
  CACHED_EMBEDDED_FONT_CSS = rules.join("\n");
  return CACHED_EMBEDDED_FONT_CSS;
}

function buildBrandMarkSvg(size = 34) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 42" width="${size}" height="${size}" style="display:block;flex-shrink:0;" aria-hidden="true">
    <circle cx="21" cy="21" r="19.5" fill="#393747" stroke="#D1D1D1" stroke-width="1.2" />
    <circle cx="21" cy="21" r="13" fill="none" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="1" stroke-dasharray="2 2.5" />
    <path d="M21 7.5 L22.7 19.3 L34.5 21 L22.7 22.7 L21 34.5 L19.3 22.7 L7.5 21 L19.3 19.3 Z" fill="#F26F24" />
    <circle cx="21" cy="21" r="2.3" fill="#FFFFFF" />
  </svg>`;
}

function buildQrSvg(url, size = 78) {
  const qr = QRCode.create(String(url), { errorCorrectionLevel: "M" });
  const modules = qr.modules.size;
  const data = qr.modules.data;
  const margin = 2;
  const total = modules + margin * 2;
  let paths = "";
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      if (data[r * modules + c]) paths += `M${c + margin},${r + margin}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}" shape-rendering="crispEdges" style="display:block;border:1px solid #D1D1D1;border-radius:8px;background:#FFFFFF;">
    <rect width="${total}" height="${total}" fill="#FFFFFF"/>
    <path d="${paths}" fill="#393747"/>
  </svg>`;
}

const ICONS = {
  check: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><polyline points="20 6 9 17 4 12"/></svg>`,
  x: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  sun: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.05" y2="7.05"/><line x1="16.95" y1="16.95" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.05" y2="16.95"/><line x1="16.95" y1="7.05" x2="19.07" y2="4.93"/></svg>`,
  moon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  spark: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  shield: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`
};

async function resolveBrowserLaunchOptions() {
  const envPath = process.env.CHROME_EXECUTABLE_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (envPath && fs.existsSync(envPath)) {
    return {
      executablePath: envPath,
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--font-render-hinting=none"]
    };
  }
  const localCandidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  ];
  for (const p of localCandidates) {
    if (fs.existsSync(p)) {
      return {
        executablePath: p,
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--font-render-hinting=none"]
      };
    }
  }
  throw new Error("Chromium executable not found. Set CHROME_EXECUTABLE_PATH or deploy with Dockerfile.");
}

function baseStyles(ar) {
  return `
    ${getBrandFontFaceCss()}
    @page {
      size: A4 portrait;
      margin: 12mm 11mm 14mm 11mm;
    }
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0; padding: 0;
      background: #FFFFFF; color: #393747;
      font-family: ${ar ? '"Janna LT", "Segoe UI", Tahoma, sans-serif' : '"Basic Sans", "Segoe UI", system-ui, sans-serif'};
      font-size: ${ar ? "9.6pt" : "9.4pt"};
      line-height: 1.5;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    h1, h2, h3, h4 {
      font-family: ${ar ? '"Janna LT", sans-serif' : '"Basic Sans Heavy", "Basic Sans", sans-serif'};
      color: #393747; margin: 0;
      break-after: avoid; page-break-after: avoid;
    }
    p { margin: 0 0 6px; orphans: 3; widows: 3; }
    ul { margin: 5px 0 0; padding-inline-start: 16px; }
    li { margin-bottom: 3.5px; break-inside: avoid; page-break-inside: avoid; }

    /* Light Printer-Friendly Editorial Header Banner */
    .cover-banner {
      border: 1.5px solid #393747;
      border-top: 5px solid #F26F24;
      border-radius: 12px;
      padding: 14px 16px;
      background: #FFFFFF;
      display: flex; justify-content: space-between; align-items: center; gap: 14px;
      margin-bottom: 12px;
      break-inside: avoid; page-break-inside: avoid;
    }
    .cover-kicker {
      font-size: 7.8pt; font-weight: 700; color: #F26F24;
      letter-spacing: 0.04em; text-transform: uppercase; margin-bottom: 3px;
    }
    .cover-name { font-size: 16pt; font-weight: 800; color: #393747; line-height: 1.2; margin-bottom: 4px; }
    .cover-meta { font-size: 8.6pt; color: #737373; }
    .cover-pills { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 7px; }
    .pill {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 2.5px 9px; border-radius: 999px;
      font-size: 8pt; font-weight: 700;
      background: #F6F6F8; border: 1px solid #D1D1D1; color: #393747;
    }
    .pill-accent { background: #FFF5EE; border-color: #F26F24; color: #393747; }

    .sec-h {
      display: flex; align-items: center; gap: 7px;
      font-size: 11.4pt; font-weight: 800; color: #393747;
      border-bottom: 1.5px solid #393747;
      padding-bottom: 4px; margin: 13px 0 8px;
      break-after: avoid; page-break-after: avoid;
    }
    .sec-num {
      display: inline-flex; align-items: center; justify-content: center;
      width: 20px; height: 20px; border-radius: 6px;
      background: #F26F24; color: #FFFFFF; font-size: 8.5pt; font-weight: 800; flex-shrink: 0;
    }

    .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
    .grid-2 > :last-child:nth-child(odd) { grid-column: 1 / -1; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .card {
      background: #FFFFFF; border: 1px solid #D1D1D1; border-radius: 9px;
      padding: 9px 11px; margin-bottom: 8px;
      break-inside: avoid; page-break-inside: avoid;
    }
    .card-soft { background: #FAFAFC; }
    .card-accent { border-top: 2.5px solid #F26F24; }
    .card-navy { border-top: 2.5px solid #393747; }
    .card-dark {
      background: #393747; color: #FFFFFF; border: 1px solid #393747;
      border-radius: 9px; padding: 10px 13px; margin-bottom: 8px;
      break-inside: avoid; page-break-inside: avoid;
    }
    .card-dark p { color: #E5E5EA; }
    .card-dark strong { color: #FFFFFF; }
    .card-title {
      display: flex; align-items: center; gap: 5px;
      font-size: 9.6pt; font-weight: 800; color: #393747; margin-bottom: 4px;
    }
    .sub-tag { font-size: 8pt; font-weight: 700; color: #F26F24; margin-bottom: 3px; }
    .muted { color: #5E5E68; font-size: 8.8pt; }

    .state-row {
      border: 1px solid #E2E2E6; border-radius: 7px; padding: 6px 8px; margin-top: 5px;
      font-size: 8.6pt; background: #FFFFFF;
    }
    .state-high { background: #FFF7F2; border-color: #F26F24; }
    .state-low { background: #F7F7F9; border-color: #D1D1D1; }

    .wheel-wrap {
      text-align: center; padding: 5px; border: 1px solid #D1D1D1; border-radius: 10px;
      background: #FFFFFF; margin-bottom: 7px;
      break-inside: avoid; page-break-inside: avoid;
    }
    .wheel-wrap svg { max-height: 205px; width: auto; max-width: 100%; display: block; margin: 0 auto; }

    table.pl-tbl {
      width: 100%; border-collapse: collapse; font-size: 8.6pt;
      margin: 6px 0 8px; border: 1px solid #D1D1D1;
    }
    table.pl-tbl thead { display: table-header-group; }
    table.pl-tbl tr { break-inside: avoid; page-break-inside: avoid; }
    table.pl-tbl th {
      background: #393747; color: #FFFFFF; padding: 5px 8px;
      text-align: start; font-weight: 700; font-size: 8.2pt;
    }
    table.pl-tbl td {
      padding: 4.5px 8px; border-top: 1px solid #E2E2E6; vertical-align: top; text-align: start;
    }
    table.pl-tbl tbody tr:nth-child(even) { background: #FAFAFC; }

    .footer-card {
      margin-top: 10px; padding: 11px 14px; border: 1px solid #D1D1D1; border-radius: 10px;
      background: #FAFAFC; display: flex; justify-content: space-between; align-items: center; gap: 14px;
      break-inside: avoid; page-break-inside: avoid;
    }

    /* Compact balanced rhythm for Two-Person Compatibility reports (prevents orphan QR spillover) */
    body.compat-doc { font-size: ${ar ? "8.9pt" : "8.9pt"}; line-height: 1.4; }
    body.compat-doc p { margin: 0 0 3.5px; }
    body.compat-doc .cover-banner { padding: 9px 13px; margin-bottom: 6px; }
    body.compat-doc .cover-name { font-size: 14.5pt; margin-bottom: 2px; }
    body.compat-doc .wheel-wrap { margin-bottom: 5px; }
    body.compat-doc .wheel-wrap svg { max-height: 140px; }
    body.compat-doc .sec-h { font-size: 10.4pt; margin: 8px 0 5px; padding-bottom: 3px; }
    body.compat-doc .grid-2 { gap: 5.5px; }
    body.compat-doc .card { padding: 6.5px 9px; margin-bottom: 5px; }
    body.compat-doc .card-title { font-size: 9pt; margin-bottom: 2.5px; }
    body.compat-doc .muted { font-size: 8.2pt; }
    body.compat-doc .state-row { padding: 4px 6.5px; margin-top: 3px; font-size: 8.1pt; }
    body.compat-doc .footer-card { margin-top: 6px; padding: 8px 12px; }
  `;
}

function renderListHtml(items = []) {
  return asList(items)
    .map((x) => {
      if (typeof x === "string") return `<li>${esc(x)}</li>`;
      const t = x.title || x.label || x.heading || "";
      const b = x.description || x.detail || x.text || x.advice || "";
      return `<li>${t ? `<strong>${esc(t)}:</strong> ` : ""}${esc(b)}</li>`;
    })
    .join("");
}

function renderSingleReportHtml(r) {
  const ar = r.language !== "en";
  const zo = r.zodiacOverview || {};
  const cc = r.coreCharacters || {};
  const pbp = r.planetByPlanet || {};
  const sum = r.summaries || {};
  const dd = r.dosAndDonts || {};
  const htd = r.howToDeal || {};
  const sun = (r.planets || []).find((p) => p.planetKey === "Sun");
  const moon = (r.planets || []).find((p) => p.planetKey === "Moon");

  const planetRows = (r.planets || [])
    .map(
      (p) => `
      <tr>
        <td><strong>${esc(p.planet)}</strong></td>
        <td style="color:#F26F24;font-weight:700;">${esc(p.sign)}</td>
        <td style="direction:ltr;font-variant-numeric:tabular-nums;">${esc(p.degree || "")}</td>
        <td>${esc(p.houseLabel || "")}</td>
      </tr>`
    )
    .join("");

  const renderCore = (core, icon, cls) => {
    if (!core) return "";
    return `
      <div class="card ${cls}" style="margin-bottom:0;">
        <div class="card-title">${icon} <span>${esc(core.roleTitle || core.heading || "")}</span></div>
        ${core.signHeadline ? `<div class="sub-tag">${esc(core.signHeadline)}</div>` : ""}
        ${core.balanced ? `<div class="state-row"><strong>${esc(core.balanced.label || (ar ? "الحالة المتوازنة" : "Balanced"))}:</strong> ${esc(core.balanced.traits || "")}${core.balanced.note ? `<div class="muted">${esc(core.balanced.note)}</div>` : ""}</div>` : ""}
        ${core.high ? `<div class="state-row state-high"><strong>${esc(core.high.label || (ar ? "عند الارتفاع / المبالغة" : "When High / Overextended"))}:</strong> ${esc(core.high.traits || "")}${core.high.note ? `<div class="muted">${esc(core.high.note)}</div>` : ""}</div>` : ""}
        ${core.low ? `<div class="state-row state-low"><strong>${esc(core.low.label || (ar ? "عند الانخفاض / الضغط" : "When Low / Stressed"))}:</strong> ${esc(core.low.traits || "")}${core.low.note ? `<div class="muted">${esc(core.low.note)}</div>` : ""}</div>` : ""}
      </div>`;
  };

  const planetCards = (pbp.items || [])
    .map(
      (item, idx) => `
      <div class="card card-accent" style="margin-bottom:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:3px;">
          <strong style="font-size:9.2pt;color:#393747;">${idx + 1}. ${esc(item.placement || item.heading || `${item.planet || ""} — ${item.sign || ""}`)}</strong>
          ${item.strengthLabel ? `<span class="pill" style="font-size:7.4pt;padding:1.5px 7px;">${esc(item.strengthLabel)}</span>` : ""}
        </div>
        ${item.role ? `<div class="sub-tag">${esc(item.role)}</div>` : ""}
        <p class="muted" style="margin:0;">${esc(item.mergedExplanation || item.description || item.text || "")}</p>
      </div>`
    )
    .join("");

  const dealCards = (htd.items || [])
    .map(
      (d) => `
      <div class="card card-navy" style="margin-bottom:0;">
        <div class="card-title">${esc(d.label || d.title || d.heading || "")}</div>
        <p class="muted" style="margin:0;">${esc(d.text || d.advice || d.description || "")}</p>
      </div>`
    )
    .join("");

  const qrSvg = buildQrSvg("https://chart.hotgraphicksa.com/?tab=match", 72);

  return `<!DOCTYPE html>
<html lang="${ar ? "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8" />
  <style>${baseStyles(ar)}</style>
</head>
<body>
  <div class="cover-banner">
    <div style="flex:1;">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
        ${buildBrandMarkSvg(30)}
        <div>
          <div class="cover-kicker">${ar ? "HotGraphic · التقرير الرسمي لتحليل الشخصية والخريطة الفلكية" : "HotGraphic · Official Character Profile & Natal Chart"}</div>
          <div style="font-size:7.8pt;color:#737373;">chart.hotgraphicksa.com</div>
        </div>
      </div>
      <div class="cover-name">${esc(r.subject?.name || "")}</div>
      <div class="cover-meta">
        ${esc(r.subject?.birthDate || "")}
        ${r.subject?.city ? ` &nbsp;·&nbsp; ${esc(r.subject.city)}` : ""}
        ${r.subject?.birthTime ? ` &nbsp;·&nbsp; ${esc(r.subject.birthTime)}` : ""}
      </div>
      <div class="cover-pills">
        ${sun?.sign ? `<span class="pill pill-accent">${ar ? "الشخصية الخارجية (الشمس):" : "Outer (Sun):"} ${esc(sun.sign)}</span>` : ""}
        ${moon?.sign ? `<span class="pill">${ar ? "الشخصية الداخلية (القمر):" : "Inner (Moon):"} ${esc(moon.sign)}</span>` : ""}
        ${zo.element ? `<span class="pill">${ar ? "العنصر:" : "Element:"} ${esc(zo.element)}</span>` : ""}
        ${zo.ruler ? `<span class="pill">${ar ? "الحاكم:" : "Ruler:"} ${esc(zo.ruler)}</span>` : ""}
      </div>
    </div>
  </div>

  ${r.aiWelcomeNote ? `<div class="card card-accent card-soft"><div class="card-title">${ICONS.spark}<span>${ar ? "النبذة الشخصية الترحيبية" : "Personal Welcome Overview"}</span></div><p style="margin:0;">${esc(r.aiWelcomeNote)}</p></div>` : ""}

  <div class="sec-h"><span class="sec-num">1</span><span>${esc(zo.title || (ar ? "نظرة شاملة على البرج والهوية" : "Zodiac Overview & Core Identity"))}</span></div>
  ${zo.nameMeaning ? `<div class="card card-navy"><strong style="font-size:9pt;">${ar ? "جوهر البرج:" : "Sign Essence:"}</strong> ${esc(zo.nameMeaning)}</div>` : ""}
  <p>${esc(zo.overview || "")}</p>
  <div class="grid-2" style="margin-bottom:8px;">
    <div class="card" style="margin-bottom:0;">
      <div class="card-title">${ICONS.check}<span>${ar ? "نقاط القوة الأساسية" : "Core Strengths"}</span></div>
      <ul class="muted">${renderListHtml(zo.strengths)}</ul>
    </div>
    <div class="card" style="margin-bottom:0;">
      <div class="card-title">${ICONS.spark}<span>${ar ? "الموهبة الفريدة والتوازن" : "Unique Gift & Harmony"}</span></div>
      <p class="muted">${esc(zo.uniqueGift || "")}</p>
      ${zo.balancingSign ? `<div style="font-size:8.4pt;"><strong>${ar ? "البرج الموازن (180°):" : "180° Balancing Sign:"}</strong> ${esc(zo.balancingSign)}</div>` : ""}
      ${zo.harmoniousSigns ? `<div style="font-size:8.4pt;margin-top:2px;"><strong>${ar ? "الأبراج الأكثر انسجاماً:" : "Harmonious Signs:"}</strong> ${esc(zo.harmoniousSigns)}</div>` : ""}
    </div>
  </div>

  <div class="sec-h"><span class="sec-num">2</span><span>${ar ? "الخريطة الفلكية الكاملة وجدول الكواكب العشرة" : "Astronomical Natal Chart Wheel & 10 Planetary Positions"}</span></div>
  <div style="display:grid;grid-template-columns:230px 1fr;gap:10px;align-items:start;margin-bottom:8px;break-inside:avoid;page-break-inside:avoid;">
    ${sanitizeInlineSvg(r.natalWheelSvg) ? `<div class="wheel-wrap" style="margin-bottom:0;">${sanitizeInlineSvg(r.natalWheelSvg)}</div>` : ""}
    <table class="pl-tbl" style="margin:0;">
      <thead>
        <tr>
          <th>${ar ? "الكوكب" : "Planet"}</th>
          <th>${ar ? "البرج" : "Sign"}</th>
          <th>${ar ? "الدرجة" : "Degree"}</th>
          <th>${ar ? "المنزل" : "House"}</th>
        </tr>
      </thead>
      <tbody>${planetRows}</tbody>
    </table>
  </div>

  <div class="sec-h" style="break-before:page;page-break-before:always;margin-top:0;"><span class="sec-num">3</span><span>${esc(cc.title || (ar ? "الشخصية الخارجية (الشمس) والداخلية (القمر)" : "Outer (Sun) & Inner (Moon) Character"))}</span></div>
  ${cc.explanation ? `<p class="muted">${esc(cc.explanation)}</p>` : ""}
  <div class="grid-2" style="margin-bottom:8px;">
    ${renderCore(cc.sun, ICONS.sun, "card-accent")}
    ${renderCore(cc.moon, ICONS.moon, "card-navy")}
  </div>

  <div class="sec-h"><span class="sec-num">4</span><span>${esc(pbp.title || (ar ? "التحليل التفصيلي للكواكب من الأقوى تأثيراً" : "Planet-by-Planet Breakdown (Strongest to Lowest)"))}</span></div>
  ${pbp.orderExplanation ? `<p class="muted">${esc(pbp.orderExplanation)}</p>` : ""}
  <div class="grid-2" style="margin-bottom:8px;">${planetCards}</div>

  <div class="sec-h"><span class="sec-num">5</span><span>${esc(sum.title || (ar ? "الملخصات التنفيذية للشخصية" : "Executive Character Summaries"))}</span></div>
  <div class="grid-3" style="margin-bottom:8px;">
    <div class="card" style="margin-bottom:0;"><div class="card-title">${ar ? "السمات الفريدة" : "Unique Features"}</div><ul class="muted">${renderListHtml(sum.uniqueFeatures)}</ul></div>
    <div class="card card-navy" style="margin-bottom:0;"><div class="card-title">${ar ? "أبرز نقاط القوة" : "Core Strengths"}</div><ul class="muted">${renderListHtml(sum.strengths)}</ul></div>
    <div class="card card-accent" style="margin-bottom:0;"><div class="card-title">${ar ? "مناطق التوازن" : "Areas to Balance"}</div><ul class="muted">${renderListHtml(sum.minimizeOrBalance)}</ul></div>
  </div>
  ${sum.whereYouNeverStop ? `<div class="card-dark"><strong>${esc(sum.whereYouNeverStop.title || (ar ? "أين لا تتوقف طاقتك:" : "Where Your Drive Never Stops:"))}</strong><p style="margin:4px 0 0;">${esc(typeof sum.whereYouNeverStop === "string" ? sum.whereYouNeverStop : (sum.whereYouNeverStop.description || sum.whereYouNeverStop.text || ""))}</p></div>` : ""}

  <div class="sec-h"><span class="sec-num">6</span><span>${esc(dd.title || (ar ? "ما يُنصح به وما يُفضّل تجنّبه" : "Things to Do & Things to Avoid"))}</span></div>
  <div class="grid-2" style="margin-bottom:8px;">
    <div class="card card-navy" style="margin-bottom:0;">
      <div class="card-title">${ICONS.check}<span>${esc(dd.dosTitle || (ar ? "افعل" : "Things to Do"))}</span></div>
      <ul class="muted">${renderListHtml(dd.dos)}</ul>
    </div>
    <div class="card card-accent" style="background:#FFF8F4;margin-bottom:0;">
      <div class="card-title">${ICONS.x}<span>${esc(dd.dontsTitle || (ar ? "تجنّب" : "Things to Avoid"))}</span></div>
      <ul class="muted">${renderListHtml(dd.donts)}</ul>
    </div>
  </div>

  ${dealCards ? `<div class="sec-h" style="break-before:page;page-break-before:always;margin-top:0;"><span class="sec-num">7</span><span>${esc(htd.title || (ar ? "دليل التعامل الذكي مع هذه الشخصية" : "Practical How-to-Deal Guide"))}</span></div><div class="grid-2" style="margin-bottom:8px;">${dealCards}</div>` : ""}

  <div class="footer-card">
    <div style="flex:1;">
      <strong style="font-size:9.2pt;color:#393747;">${ar ? "ملاحظة منهجية — HotGraphic Zodiac" : "Methodology Note — HotGraphic Zodiac"}</strong>
      <p class="muted" style="margin:3px 0 0;">
        ${ar ? "تُعدّ هذه القراءة مرجعاً إيجابياً وعملياً لتعميق الوعي الذاتي وفهم أسلوب التواصل. كل إنسان يمتلك حرية القرار والنمو عبر الزمن. امسح الرمز لتجربة دليل التوافق بين شخصين على chart.hotgraphicksa.com." : "This profile serves as a positive, practical reference for deeper self-awareness and communication. Every individual retains free will and grows with conscious choices. Scan to explore 2-person compatibility at chart.hotgraphicksa.com."}
      </p>
    </div>
    <div style="text-align:center;flex-shrink:0;">
      ${qrSvg}
      <div style="font-size:7pt;color:#737373;margin-top:3px;">${ar ? "توافق شخصين" : "2-Person Match"}</div>
    </div>
  </div>
</body>
</html>`;
}

function renderCompatibilityReportHtml(r) {
  const ar = r.language !== "en";
  const pA = r.personA || {};
  const pB = r.personB || {};
  const cc = r.coreChemistry || {};
  const qrSvg = buildQrSvg("https://chart.hotgraphicksa.com/?tab=match", 72);

  const flowCards = (r.balanceAndFlow || [])
    .map(
      (x, i) => `
      <div class="card card-navy" style="margin-bottom:0;">
        <div class="card-title">${i + 1}. ${esc(x.title || "")}</div>
        <p class="muted">${esc(x.explanation || "")}</p>
        ${x.example ? `<div class="state-row"><strong>${ar ? "مثال واقعي:" : "Real-Life Example:"}</strong> ${esc(x.example)}</div>` : ""}
      </div>`
    )
    .join("");

  const challengeCards = (r.challengesToWatch || [])
    .map(
      (x) => `
      <div class="card card-accent" style="background:#FFF9F5;margin-bottom:0;">
        <div class="card-title">${esc(x.title || "")}</div>
        <p class="muted">${esc(x.explanation || "")}</p>
        ${x.example ? `<div class="state-row"><strong>${ar ? "التعامل الذكي:" : "Smart Handling:"}</strong> ${esc(x.example)}</div>` : ""}
      </div>`
    )
    .join("");

  const renderKeyList = (items = []) =>
    items
      .map(
        (x) => `
        <div class="state-row" style="margin-top:5px;">
          <strong>${esc(x.title || "")}</strong>
          <div class="muted">${esc(x.detail || "")}</div>
          ${x.example ? `<div style="font-size:8.2pt;color:#F26F24;margin-top:2px;"><strong>${ar ? "مثال:" : "Try:"}</strong> ${esc(x.example)}</div>` : ""}
        </div>`
      )
      .join("");

  const gainCards = (r.mutualGains || [])
    .map(
      (g) => `
      <div class="card card-accent" style="margin-bottom:0;">
        ${g.area ? `<span class="pill pill-accent" style="margin-bottom:4px;">${esc(g.area)}</span>` : ""}
        <div class="card-title">${esc(g.title || "")}</div>
        <p class="muted">${esc(g.detail || "")}</p>
        ${g.example ? `<div class="state-row"><strong>${ar ? "تطبيق عملي:" : "In Action:"}</strong> ${esc(g.example)}</div>` : ""}
      </div>`
    )
    .join("");

  const renderAvoidList = (items = []) =>
    items
      .map(
        (x) => `
        <div class="state-row state-high" style="margin-top:5px;">
          <strong>${esc(x.title || "")}</strong>
          <div class="muted">${esc(x.detail || "")}</div>
          ${x.instead ? `<div style="font-size:8.2pt;color:#393747;margin-top:2px;"><strong>${ar ? "البديل الأذكى:" : "Instead:"}</strong> ${esc(x.instead)}</div>` : ""}
        </div>`
      )
      .join("");

  return `<!DOCTYPE html>
<html lang="${ar ? "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8" />
  <style>${baseStyles(ar)}</style>
</head>
<body class="compat-doc">
  <div class="cover-banner">
    <div style="flex:1;">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;">
        ${buildBrandMarkSvg(30)}
        <div>
          <div class="cover-kicker">${ar ? "HotGraphic · دليل التوافق وفهم العلاقة بين شخصين" : "HotGraphic · Two-Person Positive Compatibility Guide"}</div>
          <div style="font-size:7.8pt;color:#737373;">${esc(r.relationshipLabel || "")} · chart.hotgraphicksa.com</div>
        </div>
      </div>
      <div class="cover-name">${esc(pA.name || "Person A")} ⇄ ${esc(pB.name || "Person B")}</div>
      <div class="cover-pills">
        <span class="pill pill-accent">${esc(pA.name)}: ${esc(pA.sunSign || "")} / ${esc(pA.moonSign || "")}</span>
        <span class="pill">${esc(pB.name)}: ${esc(pB.sunSign || "")} / ${esc(pB.moonSign || "")}</span>
      </div>
    </div>
  </div>

  ${sanitizeInlineSvg(r.headerSvg) ? `<div class="wheel-wrap" style="padding:4px;border:none;">${sanitizeInlineSvg(r.headerSvg)}</div>` : ""}

  <div class="sec-h"><span class="sec-num">1</span><span>${esc(cc.headline || (ar ? "كيمياء الشخصية الخارجية والداخلية" : "Outer & Inner Core Chemistry"))}</span></div>
  <div class="card card-accent card-soft">
    ${cc.badge ? `<span class="pill pill-accent" style="margin-bottom:5px;">${esc(cc.badge)}</span>` : ""}
    <p style="margin:0;">${esc(cc.summary || "")}</p>
  </div>

  <div class="sec-h"><span class="sec-num">2</span><span>${ar ? "نقاط التكامل والتوازن الطبيعي" : "Complementary Balance & Natural Flow"}</span></div>
  <div class="grid-2" style="margin-bottom:8px;">${flowCards}</div>

  <div class="sec-h"><span class="sec-num">3</span><span>${ar ? "الاختلافات الطبيعية وكيفية احتوائها بذكاء" : "Natural Differences & Calm Handling"}</span></div>
  <div class="grid-2" style="margin-bottom:8px;">${challengeCards}</div>

  <div class="sec-h"><span class="sec-num">4</span><span>${ar ? "مفاتيح كسب التقدير والتفاهم لكل طرف" : "Essential Keys to Win Each Person's Appreciation"}</span></div>
  <div class="grid-2" style="margin-bottom:8px;">
    <div class="card card-navy" style="margin-bottom:0;">
      <div class="card-title">${ICONS.spark}<span>${ar ? `كيف تكسب قلب وتقدير ${esc(pA.name)}` : `Keys for ${esc(pA.name)}`}</span></div>
      ${renderKeyList(r.keysForA)}
    </div>
    <div class="card card-accent" style="margin-bottom:0;">
      <div class="card-title">${ICONS.spark}<span>${ar ? `كيف تكسب قلب وتقدير ${esc(pB.name)}` : `Keys for ${esc(pB.name)}`}</span></div>
      ${renderKeyList(r.keysForB)}
    </div>
  </div>

  <div class="sec-h"><span class="sec-num">5</span><span>${ar ? "فرص المكسب المشترك بينكما" : "Chart-Unique Mutual-Gain Opportunities"}</span></div>
  <div class="grid-2" style="margin-bottom:8px;">${gainCards}</div>

  <div class="sec-h"><span class="sec-num">6</span><span>${ar ? "نقاط القوة النادرة التي يقدّمها كل طرف للآخر" : "Rare Strengths Each Person Brings"}</span></div>
  <div class="grid-2" style="margin-bottom:8px;">
    <div class="card card-navy" style="margin-bottom:0;">
      <div class="card-title">${ar ? `ما يمنحه ${esc(pA.name)} لـ ${esc(pB.name)}` : `Gifts from ${esc(pA.name)} to ${esc(pB.name)}`}</div>
      ${renderKeyList(r.giftsFromAToB)}
    </div>
    <div class="card card-accent" style="margin-bottom:0;">
      <div class="card-title">${ar ? `ما يمنحه ${esc(pB.name)} لـ ${esc(pA.name)}` : `Gifts from ${esc(pB.name)} to ${esc(pA.name)}`}</div>
      ${renderKeyList(r.giftsFromBToA)}
    </div>
  </div>

  <div class="sec-h"><span class="sec-num">7</span><span>${ar ? "إرشادات وقائية هادئة للحفاظ على قرب كل طرف" : "Calm Protective Guidance to Keep Each Person Close"}</span></div>
  <div class="grid-2" style="margin-bottom:8px;">
    <div class="card" style="margin-bottom:0;">
      <div class="card-title">${ICONS.shield}<span>${ar ? `للحفاظ على قرب وود ${esc(pA.name)}` : `Keeping ${esc(pA.name)} Close`}</span></div>
      ${renderAvoidList(r.avoidToKeepA || r.avoidByBForA || [])}
    </div>
    <div class="card" style="margin-bottom:0;">
      <div class="card-title">${ICONS.shield}<span>${ar ? `للحفاظ على قرب وود ${esc(pB.name)}` : `Keeping ${esc(pB.name)} Close`}</span></div>
      ${renderAvoidList(r.avoidToKeepB || r.avoidByAForB || [])}
    </div>
  </div>

  <div class="footer-card">
    <div style="flex:1;">
      <strong style="font-size:9.2pt;color:#393747;">HotGraphic Zodiac Compatibility</strong>
      <p class="muted" style="margin:3px 0 0;">${esc(r.disclaimer || "")}</p>
    </div>
    <div style="text-align:center;flex-shrink:0;">
      ${qrSvg}
      <div style="font-size:7pt;color:#737373;margin-top:3px;">chart.hotgraphicksa.com</div>
    </div>
  </div>
</body>
</html>`;
}

export async function generateZodiacPdfBuffer(report) {
  if (!report || (!report.planets && report.type !== "compatibility")) {
    throw new Error("Invalid Zodiac report payload for PDF generation.");
  }
  if (activePdfRenders >= MAX_CONCURRENT_PDF_RENDERS) {
    const busyErr = new Error("PDF generator is busy. Please retry in a few seconds.");
    busyErr.statusCode = 503;
    throw busyErr;
  }
  activePdfRenders += 1;
  const html = report.type === "compatibility" ? renderCompatibilityReportHtml(report) : renderSingleReportHtml(report);
  const launchOpts = await resolveBrowserLaunchOptions();
  let browser;
  try {
    browser = await puppeteer.launch(launchOpts);
    const page = await browser.newPage();
    await page.setJavaScriptEnabled(false);
    await page.setRequestInterception(true);
    page.on("request", (req) => {
      const url = req.url() || "";
      if (url === "about:blank" || url.startsWith("data:")) req.continue();
      else req.abort();
    });
    await page.setContent(html, { waitUntil: "load", timeout: 30000 });

    const subjectLabel = report.type === "compatibility"
      ? `${report.personA?.name || ""} / ${report.personB?.name || ""}`
      : (report.subject?.name || "HotGraphic Zodiac");

    const pdfBytes = await page.pdf({
      format: "A4",
      landscape: false,
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: true,
      headerTemplate: "<div></div>",
      footerTemplate: `<div style="width:100%;padding:0 12mm;font-size:7.5pt;color:#737373;font-family:sans-serif;display:flex;justify-content:space-between;align-items:center;">
        <span>HotGraphic Zodiac · chart.hotgraphicksa.com</span>
        <span>${esc(subjectLabel)} · <span class="pageNumber"></span> / <span class="totalPages"></span></span>
      </div>`,
      margin: { top: "12mm", right: "11mm", bottom: "14mm", left: "11mm" }
    });

    const buffer = Buffer.from(pdfBytes);
    const pageMatches = buffer.toString("latin1").match(/\/Type\s*\/Page\b(?!s)/g);
    const pages = pageMatches ? pageMatches.length : 1;
    return { buffer, pages };
  } finally {
    if (browser) await browser.close().catch(() => {});
    activePdfRenders = Math.max(0, activePdfRenders - 1);
  }
}

export async function getNasserZodiacSamplePdfBuffer(lang = "ar", sampleLoader) {
  const cleanLang = lang === "en" ? "en" : "ar";
  if (SAMPLE_PDF_CACHE.has(cleanLang)) return SAMPLE_PDF_CACHE.get(cleanLang);
  const report = await sampleLoader(cleanLang);
  const result = await generateZodiacPdfBuffer(report);
  SAMPLE_PDF_CACHE.set(cleanLang, result);
  return result;
}
