/**
 * HotGraphic Zodiac — Real Full Sample Character Profile & Natal Chart Report
 * Uses Nasser Al-Jubaili's REAL verified details:
 *   Name: ناصر الجبيلي / Nasser Al-Jubaili (Male)
 *   Birth Date: May 26, 1992 (1992-05-26)
 *   Birthplace: Jubail Industrial City, KSA (الجبيل الصناعية، السعودية)
 */

import { runSkill } from "./engine.js";
import { getCachedSampleReport, saveCachedSampleReport } from "./db.js";

const SAMPLE_MEM_CACHE = new Map();

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function getNasserZodiacSampleReport(lang = "ar") {
  const cleanLang = lang === "en" ? "en" : "ar";
  if (SAMPLE_MEM_CACHE.has(cleanLang)) return SAMPLE_MEM_CACHE.get(cleanLang);

  const cached = await getCachedSampleReport(cleanLang);
  if (cached && cached.subject?.name && cached.natalWheelSvg) {
    SAMPLE_MEM_CACHE.set(cleanLang, cached);
    return cached;
  }

  const report = await runSkill(
    { id: "natal-chart", inputs: [] },
    {
      full_name: cleanLang === "ar" ? "ناصر الجبيلي" : "Nasser Al-Jubaili",
      gender: "male",
      birth_date: "1992-05-26",
      birth_city: cleanLang === "ar" ? "الجبيل الصناعية، السعودية" : "Jubail Industrial City, KSA",
      language: cleanLang
    }
  );
  report.isRealSample = true;

  SAMPLE_MEM_CACHE.set(cleanLang, report);
  await saveCachedSampleReport(cleanLang, report).catch(() => {});
  return report;
}

function renderListItems(items = []) {
  return (items || [])
    .map((x) => {
      if (typeof x === "string") return `<li>${esc(x)}</li>`;
      const title = x.title || x.label || x.heading || "";
      const body = x.description || x.detail || x.text || x.advice || "";
      return `<li>${title ? `<strong>${esc(title)}:</strong> ` : ""}${esc(body)}</li>`;
    })
    .join("");
}

export function renderNasserZodiacSampleHtml(r, lang = "ar", reviewsBundle = null) {
  const ar = lang !== "en";
  const zo = r.zodiacOverview || {};
  const cc = r.coreCharacters || {};
  const pbp = r.planetByPlanet || {};
  const sum = r.summaries || {};
  const dd = r.dosAndDonts || {};
  const htd = r.howToDeal || {};
  const sun = (r.planets || []).find((p) => p.planetKey === "Sun");
  const moon = (r.planets || []).find((p) => p.planetKey === "Moon");
  const revSum = reviewsBundle?.summary || {};

  const title = ar
    ? `مثال حقيقي كامل لتقرير الشخصية والخريطة الفلكية — ${r.subject?.name} (${sun?.sign || "الجوزاء"}) | HotGraphic`
    : `Real Full Sample Zodiac & Natal Chart Report — ${r.subject?.name} (${sun?.sign || "Gemini"}) | HotGraphic`;

  const planetCards = (pbp.items || [])
    .map(
      (item) => `
      <div class="box" style="border-top:3px solid #F24F26;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
          <strong style="color:#393747;font-size:0.98rem;">${esc(item.placement || item.heading || `${item.planet || ""} — ${item.sign || ""}`)}</strong>
          ${item.strengthLabel ? `<span class="pill">${esc(item.strengthLabel)}</span>` : ""}
        </div>
        <p style="margin:0;font-size:0.88rem;color:#475569;">${esc(item.mergedExplanation || item.description || item.text || "")}</p>
      </div>`
    )
    .join("");

  const dealCards = (htd.items || [])
    .map(
      (d) => `
      <div class="box" style="border-top:3px solid #393747;">
        <strong style="color:#393747;">${esc(d.label || d.title || d.heading || "")}</strong>
        <p style="margin:5px 0 0;font-size:0.88rem;color:#475569;">${esc(d.text || d.advice || d.description || "")}</p>
      </div>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="${ar ? "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(ar ? "شاهد مثالاً حقيقياً كاملاً لتقرير تحليل الشخصية والخريطة الفلكية (تقرير ناصر الجبيلي — 26 مايو 1992، الجبيل الصناعية) قبل الشراء." : "Explore a real, full HotGraphic Character Profile & Natal Chart report example (Nasser Al-Jubaili — May 26, 1992, Jubail Industrial City, KSA) before buying.")}" />
  <link rel="icon" href="/favicon.ico" />
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet" />
  <style>
    :root { --orange:#F24F26; --purple:#393747; --purple-dark:#2c2a38; --bg:#f6f6f7; --border:#e2e8f0; --muted:#64748b; }
    * { box-sizing:border-box; }
    body { margin:0; background:var(--bg); color:var(--purple); font-family:${ar ? '"Tajawal",sans-serif' : '"Montserrat",sans-serif'}; line-height:1.75; }
    .topbar { background:var(--purple); color:#fff; border-bottom:4px solid var(--orange); padding:13px 20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; }
    .topbar a { color:#fff; text-decoration:none; font-weight:800; }
    .btn { display:inline-flex; align-items:center; gap:6px; border:none; border-radius:10px; padding:9px 16px; font-family:inherit; font-weight:800; font-size:0.88rem; cursor:pointer; text-decoration:none; }
    .btn-orange { background:var(--orange); color:#fff; }
    .btn-ghost { background:rgba(255,255,255,0.12); color:#fff; border:1px solid rgba(255,255,255,0.25); }
    .wrap { max-width:980px; margin:20px auto; padding:0 14px 60px; }
    .sample-ribbon {
      background:linear-gradient(135deg,#fff3ef,#ffe4db); border:2px solid var(--orange); border-radius:16px;
      padding:18px 22px; margin-bottom:18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;
    }
    .card { background:#fff; border:1px solid var(--border); border-radius:16px; padding:24px 26px; box-shadow:0 6px 24px rgba(57,55,71,0.08); margin-bottom:18px; }
    .hero { background:linear-gradient(135deg,var(--purple),var(--purple-dark)); color:#fff; border-radius:16px; padding:24px 26px; border-bottom:5px solid var(--orange); margin-bottom:18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px; }
    .grid-2 { display:grid; grid-template-columns:repeat(auto-fit,minmax(280px,1fr)); gap:14px; }
    .box { background:#f8fafc; border:1px solid var(--border); border-radius:12px; padding:14px 16px; }
    .sec-h { font-size:1.18rem; font-weight:900; color:var(--purple); border-bottom:2px solid #f1f5f9; padding-bottom:6px; margin:24px 0 12px; }
    .pill { display:inline-block; background:#fff3ef; color:var(--orange); border:1px solid #fecbb9; padding:2px 10px; border-radius:999px; font-weight:800; font-size:0.78rem; }
    .cta-foot { background:linear-gradient(135deg,var(--purple),var(--purple-dark)); color:#fff; border-radius:18px; padding:28px 24px; text-align:center; border:2px solid var(--orange); }
    @media print { .no-print { display:none !important; } body { background:#fff; } .card { box-shadow:none; border:none; padding:0; } }
  </style>
</head>
<body>
  <header class="topbar no-print">
    <a href="/">HotGraphic Zodiac</a>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      <a class="btn btn-ghost" href="/sample?lang=${ar ? "en" : "ar"}">${ar ? "English Sample" : "النسخة العربية"}</a>
      <button class="btn btn-ghost" onclick="window.print()">🖨️ ${ar ? "طباعة / حفظ PDF" : "Print / Save PDF"}</button>
      <a class="btn btn-orange" href="/">${ar ? "أنشئ تقريرك الخاص الآن" : "Generate Your Own Report"}</a>
    </div>
  </header>

  <main class="wrap">
    <div class="sample-ribbon no-print">
      <div style="flex:1;min-width:240px;">
        <div style="display:inline-block;background:#F24F26;color:#fff;font-size:0.76rem;font-weight:900;padding:3px 10px;border-radius:999px;margin-bottom:6px;">
          ${ar ? "👁️ مثال حقيقي كامل قبل الشراء" : "👁️ 100% REAL SAMPLE REPORT PREVIEW"}
        </div>
        <h1 style="margin:0 0 4px;font-size:1.32rem;color:#2c2a38;">
          ${ar ? "مثال حقيقي: تقرير ناصر الجبيلي (26 مايو 1992 · الجبيل الصناعية)" : "Real Example: Nasser Al-Jubaili (May 26, 1992 · Jubail Industrial City, KSA)"}
        </h1>
        <p style="margin:0;font-size:0.9rem;color:#7c2d12;">
          ${ar ? "شاهد جودة الخريطة الفلكية الكاملة، تحليل الشمس والقمر والكواكب، ودليل التعامل العملي قبل إنشاء تقريرك." : "See the exact depth of the Natal Chart wheel, Sun & Moon balance, planet analysis, and How-to-Deal guide before creating yours."}
        </p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-ghost" style="background:#393747;color:#fff;" onclick="window.print()">🖨️ ${ar ? "حفظ PDF" : "Save PDF"}</button>
        <a class="btn btn-orange" href="/">🚀 ${ar ? "أنشئ تقريرك الآن" : "Get Your Report"}</a>
      </div>
    </div>

    <div class="hero">
      <div style="flex:1;min-width:240px;">
        <span class="pill" style="background:rgba(242,79,38,0.22);color:#ffb8a3;border-color:#F24F26;">${ar ? "نسخة مثال حقيقي · التقرير الشخصي الشامل" : "REAL SAMPLE · OFFICIAL CHARACTER PROFILE"}</span>
        <h2 style="margin:8px 0 4px;font-size:1.8rem;color:#fff;">${esc(r.subject?.name)}</h2>
        <div style="font-size:0.92rem;color:#e2e8f0;">
          📅 ${esc(r.subject?.birthDate)} · 📍 ${esc(r.subject?.city)}
        </div>
        <div style="margin-top:8px;font-size:0.92rem;color:#fde68a;font-weight:700;">
          ☀️ ${ar ? "الشمس:" : "Sun:"} ${esc(sun?.sign || "")} &nbsp;·&nbsp; 🌙 ${ar ? "القمر:" : "Moon:"} ${esc(moon?.sign || "")}
          ${revSum.count ? ` &nbsp;·&nbsp; ⭐ ${revSum.avgRating}/5 (${revSum.count} ${ar ? "مراجعة موثّقة" : "verified reviews"})` : ""}
        </div>
      </div>
      <div style="max-width:110px;">${r.zodiacEmblemSvg || ""}</div>
    </div>

    <div class="card">
      ${r.aiWelcomeNote ? `<div class="box" style="background:#fff3ef;border-color:#fecbb9;margin-bottom:16px;"><strong>✨ ${ar ? "النبذة الشخصية:" : "Personal Welcome Note:"}</strong><p style="margin:6px 0 0;">${esc(r.aiWelcomeNote)}</p></div>` : ""}

      <div class="sec-h" style="margin-top:0;">1. ${esc(zo.title || (ar ? "نظرة شاملة على البرج والهوية" : "Zodiac Overview"))}</div>
      <p>${esc(zo.overview || "")}</p>
      <div class="grid-2">
        <div class="box"><strong>🌟 ${ar ? "نقاط القوة الأساسية:" : "Core Strengths:"}</strong><p style="margin:4px 0 0;">${esc(zo.strengths || "")}</p></div>
        <div class="box"><strong>🎁 ${ar ? "الموهبة الفريدة:" : "Unique Gift:"}</strong><p style="margin:4px 0 0;">${esc(zo.uniqueGift || "")}</p></div>
      </div>

      <div class="sec-h">2. ${ar ? "الخريطة الفلكية الكاملة (Natal Chart Wheel)" : "Full Astronomical Natal Chart Wheel"}</div>
      <div class="box" style="text-align:center;background:#fff;">${r.natalWheelSvg || ""}</div>

      <div class="sec-h">3. ${esc(cc.title || (ar ? "الشخصية الخارجية (الشمس) والداخلية (القمر)" : "Outer (Sun) & Inner (Moon) Character"))}</div>
      <div class="grid-2">
        <div class="box" style="border-top:4px solid #F24F26;">
          <strong>☀️ ${esc(cc.sun?.roleTitle || (ar ? "الشخصية الخارجية (الشمس)" : "Sun Character"))}</strong>
          ${cc.sun?.balanced?.traits ? `<p style="margin:6px 0 4px;font-size:0.88rem;"><b>${ar ? "المتوازن:" : "Balanced:"}</b> ${esc(cc.sun.balanced.traits)}</p>` : ""}
          ${cc.sun?.high?.traits ? `<p style="margin:0 0 4px;font-size:0.86rem;color:#475569;"><b>${ar ? "عند الارتفاع:" : "High:"}</b> ${esc(cc.sun.high.traits)}</p>` : ""}
          ${cc.sun?.low?.traits ? `<p style="margin:0;font-size:0.86rem;color:#475569;"><b>${ar ? "عند التحدي:" : "Low:"}</b> ${esc(cc.sun.low.traits)}</p>` : ""}
        </div>
        <div class="box" style="border-top:4px solid #393747;">
          <strong>🌙 ${esc(cc.moon?.roleTitle || (ar ? "الشخصية الداخلية (القمر)" : "Moon Character"))}</strong>
          ${cc.moon?.balanced?.traits ? `<p style="margin:6px 0 4px;font-size:0.88rem;"><b>${ar ? "المتوازن:" : "Balanced:"}</b> ${esc(cc.moon.balanced.traits)}</p>` : ""}
          ${cc.moon?.high?.traits ? `<p style="margin:0 0 4px;font-size:0.86rem;color:#475569;"><b>${ar ? "عند الارتفاع:" : "High:"}</b> ${esc(cc.moon.high.traits)}</p>` : ""}
          ${cc.moon?.low?.traits ? `<p style="margin:0;font-size:0.86rem;color:#475569;"><b>${ar ? "عند التحدي:" : "Low:"}</b> ${esc(cc.moon.low.traits)}</p>` : ""}
        </div>
      </div>

      <div class="sec-h">4. ${esc(pbp.title || (ar ? "تحليل الكواكب من الأقوى تأثيراً" : "Planet-by-Planet Breakdown"))}</div>
      <div class="grid-2">${planetCards}</div>

      <div class="sec-h">5. ${esc(dd.title || (ar ? "ما يُنصح به وما يُفضّل تجنّبه" : "Things to Do & Avoid"))}</div>
      <div class="grid-2">
        <div class="box" style="background:#f0fdf4;border-color:#bbf7d0;">
          <strong style="color:#166534;">✔ ${esc(dd.dosTitle || (ar ? "افعل" : "Things to Do"))}</strong>
          <ul>${renderListItems(dd.dos)}</ul>
        </div>
        <div class="box" style="background:#fef2f2;border-color:#fecaca;">
          <strong style="color:#991b1b;">✖ ${esc(dd.dontsTitle || (ar ? "تجنّب" : "Things to Avoid"))}</strong>
          <ul>${renderListItems(dd.donts)}</ul>
        </div>
      </div>

      ${dealCards ? `<div class="sec-h">6. ${esc(htd.title || (ar ? "دليل التعامل الذكي مع هذه الشخصية" : "How to Deal With This Profile"))}</div><div class="grid-2">${dealCards}</div>` : ""}

      ${sum.whereYouNeverStop ? `<div class="box" style="margin-top:16px;background:#fffbeb;border-color:#fde68a;"><strong>🔥 ${esc(sum.whereYouNeverStop.title || (ar ? "أين لا تتوقف طاقتك:" : "Where Your Drive Never Stops:"))}</strong><p style="margin:4px 0 0;">${esc(typeof sum.whereYouNeverStop === "string" ? sum.whereYouNeverStop : (sum.whereYouNeverStop.description || sum.whereYouNeverStop.text || ""))}</p></div>` : ""}
    </div>

    <div class="cta-foot no-print">
      <h2 style="margin:0 0 8px;color:#fff;">${ar ? "جاهز لاكتشاف خريطتك الفلكية وتقريرك الشخصي الكامل؟" : "Ready to Generate Your Own Full Character & Natal Chart Report?"}</h2>
      <p style="margin:0 auto 18px;max-width:620px;color:#e2e8f0;">
        ${ar ? "أنشئ تقريرك الفردي أو تقرير توافق شخصين مع المستشار الذكي فوراً خلال ثوانٍ." : "Create your personal profile or 2-person compatibility guide with the live AI Advisor in seconds."}
      </p>
      <a class="btn btn-orange" style="padding:13px 28px;font-size:1rem;" href="/">🚀 ${ar ? "ابدأ إنشاء تقريرك الآن" : "Create Your Own Report Now"}</a>
    </div>
  </main>
</body>
</html>`;
}
