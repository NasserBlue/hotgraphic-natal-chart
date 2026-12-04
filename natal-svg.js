/**
 * Official, Balanced, Professional SVG Generators for Asset #1:
 * 1. generateZodiacEmblemSvg(sign, lang) — Refined celestial emblem (properly mirrored for RTL Arabic!)
 * 2. generateNatalWheelSvg(chart, lang)  — Full Astrotheme-style 12-sign, 12-house, 10-planet SVG wheel
 */

import { SIGNS } from "./natal-data.js";

const ELEMENT_COLORS = {
  Fire:  { bg: "#fff7ed", border: "#ea580c", accent: "#c2410c", soft: "#fed7aa" },
  Earth: { bg: "#f0fdf4", border: "#15803d", accent: "#166534", soft: "#bbf7d0" },
  Air:   { bg: "#f0f9ff", border: "#0369a1", accent: "#075985", soft: "#bae6fd" },
  Water: { bg: "#eef2ff", border: "#4338ca", accent: "#3730a3", soft: "#c7d2fe" }
};

function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function polarToCartesian(cx, cy, r, angleDeg) {
  const svgRad = ((180 - angleDeg) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(svgRad),
    y: cy + r * Math.sin(svgRad)
  };
}

function describeArcSector(cx, cy, rInner, rOuter, startDeg, endDeg) {
  const p1 = polarToCartesian(cx, cy, rOuter, startDeg);
  const p2 = polarToCartesian(cx, cy, rOuter, endDeg);
  const p3 = polarToCartesian(cx, cy, rInner, endDeg);
  const p4 = polarToCartesian(cx, cy, rInner, startDeg);
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 0 0 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 0 1 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    "Z"
  ].join(" ");
}

export function generateZodiacEmblemSvg(sign, lang) {
  const s = sign[lang];
  const ar = lang === "ar";
  const palette = ELEMENT_COLORS[sign.elementKey] || ELEMENT_COLORS.Air;

  // Mirror cleanly for RTL Arabic: emblem on the RIGHT (cx=638), Arabic text right-aligned at x=516
  // For LTR English: emblem on the LEFT (cx=122), English text left-aligned at x=244
  const cx = ar ? 638 : 122;
  const textX = ar ? 516 : 244;
  // Note: Inside dir="rtl", SVG text-anchor="start" aligns to the right edge of x,
  // so we explicitly set direction="ltr" on the <svg> and control text-anchor predictably!
  const anchor = ar ? "end" : "start";

  const topLabel = ar ? "ملف الشخصية الفلكي الرسمي" : "OFFICIAL CHARACTER PROFILE";
  const subtitle = ar
    ? `${s.element}  •  ${s.modality}  •  الكوكب المسيطر: ${s.ruler}`
    : `${s.element} Element  •  ${s.modality} Modality  •  Ruler: ${s.ruler}`;
  const houseTag = ar
    ? `المنزل الطبيعي ${sign.house}  •  ${s.dates}`
    : `Natural House ${sign.house}  •  ${s.dates}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" direction="ltr" role="img" aria-label="${esc(s.name)} Official Zodiac Emblem">
  <defs>
    <linearGradient id="bannerBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#393747"/>
      <stop offset="70%" stop-color="#2e2c3a"/>
      <stop offset="100%" stop-color="#453f54"/>
    </linearGradient>
    <linearGradient id="brandAccent" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F24F26"/>
      <stop offset="100%" stop-color="#ff7a55"/>
    </linearGradient>
  </defs>
  <rect width="760" height="220" rx="18" fill="url(#bannerBg)"/>
  <rect x="8" y="8" width="744" height="204" rx="13" fill="none" stroke="#D1D1D1" stroke-width="1" opacity="0.35"/>
  <rect x="${ar ? 746 : 8}" y="28" width="6" height="164" rx="3" fill="#F24F26"/>

  <!-- Subtle celestial geometric orbits -->
  <circle cx="${cx}" cy="110" r="82" fill="none" stroke="#D1D1D1" stroke-width="0.7" stroke-dasharray="3 4" opacity="0.4"/>
  <circle cx="${cx}" cy="110" r="64" fill="#FFFFFF" fill-opacity="0.06" stroke="url(#brandAccent)" stroke-width="2.2"/>
  <circle cx="${cx}" cy="110" r="52" fill="none" stroke="#D1D1D1" stroke-width="0.8" opacity="0.5"/>
  <line x1="${cx}" y1="22" x2="${cx}" y2="38" stroke="#F24F26" stroke-width="1.5" opacity="0.85"/>
  <line x1="${cx}" y1="182" x2="${cx}" y2="198" stroke="#F24F26" stroke-width="1.5" opacity="0.85"/>
  <line x1="${cx - 88}" y1="110" x2="${cx - 72}" y2="110" stroke="#F24F26" stroke-width="1.5" opacity="0.85"/>
  <line x1="${cx + 72}" y1="110" x2="${cx + 88}" y2="110" stroke="#F24F26" stroke-width="1.5" opacity="0.85"/>

  <!-- Crisp Zodiac Glyph -->
  <text x="${cx}" y="131" text-anchor="middle" font-size="60" fill="#FFFFFF" font-family="Segoe UI Symbol, Apple Symbols, Noto Sans Symbols, serif">${sign.symbol}</text>

  <!-- Title & Metadata -->
  <text x="${textX}" y="68" text-anchor="${anchor}" font-size="13" letter-spacing="${ar ? "0" : "2"}" fill="#F24F26" font-family="${ar ? "'Jannah LT', 'Jannah', 'Tajawal', Tahoma, sans-serif" : "'Basic Sans Heavy', 'Basic Sans', 'Plus Jakarta Sans', system-ui, sans-serif"}" font-weight="700">${esc(topLabel)}</text>
  <text x="${textX}" y="118" text-anchor="${anchor}" font-size="38" fill="#FFFFFF" font-family="${ar ? "'Jannah LT', 'Jannah', 'Tajawal', Tahoma, sans-serif" : "'Basic Sans Heavy', 'Basic Sans', 'Plus Jakarta Sans', system-ui, sans-serif"}" font-weight="800">${esc(s.name)}</text>
  <text x="${textX}" y="152" text-anchor="${anchor}" font-size="15" fill="#D1D1D1" font-family="${ar ? "'Jannah LT', 'Jannah', 'Tajawal', Tahoma, sans-serif" : "'Basic Sans Heavy', 'Basic Sans', 'Plus Jakarta Sans', system-ui, sans-serif"}">${esc(subtitle)}</text>
  <text x="${textX}" y="180" text-anchor="${anchor}" font-size="13" fill="#D1D1D1" opacity="0.8" font-family="${ar ? "'Jannah LT', 'Jannah', 'Tajawal', Tahoma, sans-serif" : "'Basic Sans Heavy', 'Basic Sans', 'Plus Jakarta Sans', system-ui, sans-serif"}">${esc(houseTag)}</text>
</svg>`;
}

export function generateNatalWheelSvg(chart, lang) {
  const size = 600;
  const cx = 300;
  const cy = 300;
  const rOuter = 276;
  const rSignInner = 228;
  const rHouseInner = 196;
  const rPlanetRing = 160;
  const rAspectRing = 122;

  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" direction="ltr" role="img" aria-label="Natal Chart Wheel">`);
  parts.push(`<rect width="${size}" height="${size}" rx="18" fill="#ffffff"/>`);

  for (const s of SIGNS) {
    const start = s.index * 30;
    const end = start + 30;
    const mid = start + 15;
    const pal = ELEMENT_COLORS[s.elementKey];
    const path = describeArcSector(cx, cy, rSignInner, rOuter, start, end);
    parts.push(`<path d="${path}" fill="${pal.bg}" stroke="#cbd5e1" stroke-width="1"/>`);

    const pos = polarToCartesian(cx, cy, (rOuter + rSignInner) / 2, mid);
    parts.push(`<text x="${pos.x.toFixed(1)}" y="${(pos.y + 7).toFixed(1)}" text-anchor="middle" font-size="22" fill="${pal.accent}" font-family="Segoe UI Symbol, Apple Symbols, serif"><title>${esc(s[lang].name)} (${esc(s[lang].element)})</title>${s.symbol}</text>`);
  }

  for (let h = 1; h <= 12; h++) {
    const start = (h - 1) * 30;
    const mid = start + 15;
    const pOut = polarToCartesian(cx, cy, rSignInner, start);
    const pIn = polarToCartesian(cx, cy, rAspectRing, start);
    parts.push(`<line x1="${pOut.x.toFixed(1)}" y1="${pOut.y.toFixed(1)}" x2="${pIn.x.toFixed(1)}" y2="${pIn.y.toFixed(1)}" stroke="#cbd5e1" stroke-width="0.9" stroke-dasharray="${h % 3 === 1 ? "none" : "3 3"}"/>`);

    const hPos = polarToCartesian(cx, cy, (rSignInner + rHouseInner) / 2, mid);
    parts.push(`<text x="${hPos.x.toFixed(1)}" y="${(hPos.y + 4).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#64748b" font-family="system-ui, sans-serif">${h}</text>`);
  }

  parts.push(`<circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="none" stroke="#334155" stroke-width="2"/>`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="${rSignInner}" fill="none" stroke="#475569" stroke-width="1.4"/>`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="${rHouseInner}" fill="none" stroke="#cbd5e1" stroke-width="1"/>`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="${rAspectRing}" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.2"/>`);

  const byKey = Object.fromEntries(chart.placements.map((p) => [p.planetKey, p]));
  for (const asp of chart.aspects) {
    const pA = byKey[asp.planetA];
    const pB = byKey[asp.planetB];
    if (!pA || !pB) continue;
    const aPos = polarToCartesian(cx, cy, rAspectRing - 2, pA.longitude);
    const bPos = polarToCartesian(cx, cy, rAspectRing - 2, pB.longitude);
    parts.push(`<line x1="${aPos.x.toFixed(1)}" y1="${aPos.y.toFixed(1)}" x2="${bPos.x.toFixed(1)}" y2="${bPos.y.toFixed(1)}" stroke="${asp.aspect.color}" stroke-width="1.3" opacity="0.65"><title>${esc(asp.planetA)} ${asp.symbol} ${esc(asp.planetB)} (${asp.orb}°)</title></line>`);
  }

  const sorted = [...chart.placements].sort((a, b) => a.longitude - b.longitude);
  const displayAngles = sorted.map((p) => p.longitude);
  const minGap = 13;
  for (let pass = 0; pass < 6; pass++) {
    for (let i = 0; i < displayAngles.length; i++) {
      const next = (i + 1) % displayAngles.length;
      let diff = displayAngles[next] - displayAngles[i];
      if (next === 0) diff += 360;
      if (diff < minGap) {
        const push = (minGap - diff) / 2;
        displayAngles[i] = (displayAngles[i] - push + 360) % 360;
        displayAngles[next] = (displayAngles[next] + push) % 360;
      }
    }
  }

  sorted.forEach((p, idx) => {
    const truePos = polarToCartesian(cx, cy, rHouseInner, p.longitude);
    const tickEnd = polarToCartesian(cx, cy, rHouseInner - 8, p.longitude);
    const labelPos = polarToCartesian(cx, cy, rPlanetRing, displayAngles[idx]);
    const color = p.planet.color || "#1e293b";

    parts.push(`<line x1="${truePos.x.toFixed(1)}" y1="${truePos.y.toFixed(1)}" x2="${tickEnd.x.toFixed(1)}" y2="${tickEnd.y.toFixed(1)}" stroke="${color}" stroke-width="2"/>`);
    parts.push(`<line x1="${tickEnd.x.toFixed(1)}" y1="${tickEnd.y.toFixed(1)}" x2="${labelPos.x.toFixed(1)}" y2="${labelPos.y.toFixed(1)}" stroke="${color}" stroke-width="0.7" opacity="0.45"/>`);
    parts.push(`<circle cx="${labelPos.x.toFixed(1)}" cy="${labelPos.y.toFixed(1)}" r="13.5" fill="#ffffff" stroke="${color}" stroke-width="1.8"/>`);
    parts.push(`<text x="${labelPos.x.toFixed(1)}" y="${(labelPos.y + 5.5).toFixed(1)}" text-anchor="middle" font-size="15.5" font-weight="700" fill="${color}" font-family="Segoe UI Symbol, Apple Symbols, serif"><title>${esc(p.planet[lang].name)}: ${esc(p.sign[lang].name)} ${p.degreeInSign}° (${esc(p.house[lang].label)})</title>${p.planetSymbol}</text>`);
  });

  parts.push(`<circle cx="${cx}" cy="${cy}" r="18" fill="#ffffff" stroke="#e2e8f0" stroke-width="1"/>`);
  parts.push(`<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="12" fill="#94a3b8">✦</text>`);
  parts.push(`</svg>`);
  return parts.join("\n");
}
