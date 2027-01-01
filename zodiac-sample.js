/**
 * HotGraphic Zodiac — FULL UNABRIDGED Real Sample Character Profile & Natal Chart Report
 * Uses Nasser Al-Jubaili's REAL verified details:
 *   Name: ناصر الجبيلي / Nasser Al-Jubaili (Male)
 *   Birth Date: May 26, 1992 (1992-05-26)
 *   Birthplace: Jubail Industrial City, KSA (الجبيل الصناعية، السعودية)
 * Displays 100% of every section (Overview, Wheel, 10-Planet Table, Sun & Moon Balanced/High/Low,
 * ALL Planet-by-Planet breakdowns, Full 3-Column Summaries + Mars Drive, DOs & DON'Ts, and Full How-to-Deal Guide)!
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

function renderCoreCard(core, emoji, borderColor, ar) {
  if (!core) return "";
  return `
    <div class="box" style="border-top:3px solid ${borderColor};background:#FFFFFF;">
      <h3 style="margin:0 0 6px;color:#393747;font-size:1.05rem;">${emoji} ${esc(core.roleTitle || core.heading || "")}</h3>
      ${core.signHeadline ? `<div style="font-size:0.86rem;font-weight:800;color:#F26F24;margin-bottom:8px;">${esc(core.signHeadline)}</div>` : ""}
      ${core.balanced ? `<div style="background:#FFFFFF;border:1px solid #393747;border-radius:10px;padding:10px 12px;margin-bottom:8px;font-size:0.88rem;"><strong style="color:#393747;">✔ ${esc(core.balanced.label || (ar ? "الحالة المتوازنة" : "Balanced"))}:</strong> ${esc(core.balanced.traits || "")} ${core.balanced.note ? `<div style="color:#737373;margin-top:3px;">${esc(core.balanced.note)}</div>` : ""}</div>` : ""}
      ${core.high ? `<div style="background:rgba(242,111,36,0.06);border:1px solid #F26F24;border-radius:10px;padding:10px 12px;margin-bottom:8px;font-size:0.88rem;"><strong style="color:#393747;">⚡ ${esc(core.high.label || (ar ? "عند الارتفاع / المبالغة" : "When High / Overextended"))}:</strong> ${esc(core.high.traits || "")} ${core.high.note ? `<div style="color:#737373;margin-top:3px;">${esc(core.high.note)}</div>` : ""}</div>` : ""}
      ${core.low ? `<div style="background:rgba(209,209,209,0.16);border:1px solid #D1D1D1;border-radius:10px;padding:10px 12px;font-size:0.88rem;"><strong style="color:#393747;">🌙 ${esc(core.low.label || (ar ? "عند الانخفاض / الضغط" : "When Low / Stressed"))}:</strong> ${esc(core.low.traits || "")} ${core.low.note ? `<div style="color:#737373;margin-top:3px;">${esc(core.low.note)}</div>` : ""}</div>` : ""}
    </div>`;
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
    ? `مثال حقيقي كامل بدون اختصار لتقرير الشخصية والخريطة الفلكية — ${r.subject?.name} (${sun?.sign || "الجوزاء"}) | HotGraphic`
    : `Full Unabridged Real Sample Zodiac & Natal Chart Report — ${r.subject?.name} (${sun?.sign || "Gemini"}) | HotGraphic`;

  const planetTableRows = (r.planets || [])
    .map(
      (p) => `
      <tr>
        <td><strong>${esc(p.planet)}</strong></td>
        <td style="color:#F26F24;font-weight:800;">${esc(p.sign)}</td>
        <td style="direction:ltr;">${esc(p.degree || "")}</td>
        <td>${esc(p.houseLabel || "")}</td>
        <td>${esc(p.element || "")}</td>
      </tr>`
    )
    .join("");

  const planetCards = (pbp.items || [])
    .map(
      (item, idx) => `
      <div class="box" style="border-top:3px solid #F26F24;background:#FFFFFF;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
          <strong style="color:#393747;font-size:0.98rem;">${idx + 1}. ${esc(item.placement || item.heading || `${item.planet || ""} — ${item.sign || ""}`)}</strong>
          ${item.strengthLabel ? `<span class="pill">${esc(item.strengthLabel)}</span>` : ""}
        </div>
        ${item.role ? `<div style="font-size:0.82rem;color:#F26F24;font-weight:700;margin-bottom:4px;">${esc(item.role)}</div>` : ""}
        <p style="margin:0;font-size:0.9rem;color:#737373;line-height:1.72;">${esc(item.mergedExplanation || item.description || item.text || "")}</p>
      </div>`
    )
    .join("");

  const dealCards = (htd.items || [])
    .map(
      (d) => `
      <div class="box" style="border-top:3px solid #393747;background:#FFFFFF;">
        <strong style="color:#393747;font-size:0.98rem;">${esc(d.label || d.title || d.heading || "")}</strong>
        <p style="margin:5px 0 0;font-size:0.9rem;color:#737373;line-height:1.7;">${esc(d.text || d.advice || d.description || "")}</p>
      </div>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="${ar ? "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(ar ? "شاهد النسخة الكاملة غير المختصرة من تقرير تحليل الشخصية والخريطة الفلكية الحقيقي لناصر الجبيلي (26 مايو 1992، الجبيل الصناعية) قبل الشراء." : "Explore the complete, unabridged HotGraphic Character Profile & Natal Chart sample report (Nasser Al-Jubaili — May 26, 1992, Jubail Industrial City, KSA) before buying.")}" />
  <link rel="icon" href="/favicon.ico" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet" />
  <style>
    @font-face {
      font-family: "Janna LT";
      src: url("/fonts/Janna-LT-Regular.ttf") format("truetype");
      font-weight: 400 600;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: "Janna LT";
      src: url("/fonts/Janna-LT-Bold.ttf") format("truetype");
      font-weight: 700 800;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: "Basic Sans";
      src: url("/fonts/Basic-Sans-Regular.ttf") format("truetype");
      font-weight: 400 600;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: "Basic Sans";
      src: url("/fonts/Basic-Sans-Heavy.ttf") format("truetype");
      font-weight: 700 900;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: "Basic Sans Heavy";
      src: url("/fonts/Basic-Sans-Heavy.ttf") format("truetype");
      font-weight: 700 900;
      font-style: normal;
      font-display: swap;
    }
    :root {
      --orange:#F26F24; --purple:#393747; --purple-dark:#2D2B38; --bg:#FFFFFF; --subtle:rgba(209,209,209,0.16); --border:#D1D1D1; --muted:#737373;
      --font-display-ar:"Janna LT","Tajawal",sans-serif;
      --font-ar:"Janna LT","Tajawal",Tahoma,sans-serif;
      --font-display-en:"Basic Sans Heavy","Basic Sans","Plus Jakarta Sans",system-ui,sans-serif;
      --font-en:"Basic Sans","Plus Jakarta Sans",system-ui,sans-serif;
    }
    * { box-sizing:border-box; }
    body { margin:0; background:var(--bg); color:var(--purple); font-family:${ar ? 'var(--font-ar)' : 'var(--font-en)'}; font-weight:400; line-height:1.78; -webkit-font-smoothing:antialiased; }
    h1,h2,h3 { font-family:${ar ? 'var(--font-display-ar)' : 'var(--font-display-en)'}; font-weight:700; }
    .topbar { position:sticky; top:0; z-index:40; background:linear-gradient(135deg,var(--purple),var(--purple-dark)); color:#FFFFFF; border-bottom:1px solid rgba(209,209,209,0.22); padding:14px 24px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; box-shadow:0 8px 24px rgba(57,55,71,0.18); }
    .topbar a { color:#FFFFFF; text-decoration:none; font-weight:800; }
    .btn { display:inline-flex; align-items:center; gap:6px; border:none; border-radius:10px; padding:9px 16px; min-height:40px; font-family:inherit; font-weight:800; font-size:0.86rem; cursor:pointer; text-decoration:none; transition:180ms ease; }
    .btn-orange { background:var(--orange); color:#FFFFFF; border:1px solid var(--orange); }
    .btn-orange:hover { filter:brightness(0.94); }
    .btn-ghost { background:rgba(255,255,255,0.1); color:#FFFFFF; border:1px solid rgba(209,209,209,0.35); }
    .btn-ghost:hover { background:rgba(255,255,255,0.18); }
    .wrap { max-width:1040px; margin:24px auto; padding:0 18px 64px; }
    .sample-ribbon {
      background:#FFFFFF; border:1px solid var(--border); border-radius:18px;
      padding:20px 24px; margin-bottom:20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;
      box-shadow:0 12px 32px -14px rgba(57,55,71,0.09);
    }
    .card { background:#FFFFFF; border:1px solid var(--border); border-radius:18px; padding:28px 30px; box-shadow:0 12px 32px -14px rgba(57,55,71,0.09); margin-bottom:20px; }
    .hero { background:linear-gradient(135deg,var(--purple),var(--purple-dark)); color:#FFFFFF; border-radius:18px; padding:28px 30px; margin-bottom:20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px; box-shadow:0 18px 40px -16px rgba(57,55,71,0.28); }
    .grid-2 { display:grid; grid-template-columns:repeat(auto-fit,minmax(290px,1fr)); gap:16px; }
    .grid-3 { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:16px; }
    .box { background:var(--subtle); border:1px solid var(--border); border-radius:14px; padding:16px 18px; }
    .sec-h { font-size:1.28rem; font-weight:800; color:var(--purple); border-bottom:1px solid var(--border); padding-bottom:8px; margin:30px 0 16px; }
    .pill { display:inline-block; background:#FFFFFF; color:var(--purple); border:1px solid var(--border); padding:3px 12px; border-radius:999px; font-weight:700; font-size:0.78rem; }
    table.pl-tbl { width:100%; border-collapse:collapse; font-size:0.9rem; margin-top:16px; background:#FFFFFF; border:1px solid var(--border); border-radius:12px; overflow:hidden; }
    table.pl-tbl th { background:var(--purple); color:#FFFFFF; padding:10px 12px; text-align:start; font-weight:700; }
    table.pl-tbl td { padding:9px 12px; border-top:1px solid var(--border); color:var(--purple); }
    table.pl-tbl tbody tr:nth-child(even) { background:var(--subtle); }
    .cta-foot { background:linear-gradient(135deg,var(--purple),var(--purple-dark)); color:#FFFFFF; border-radius:18px; padding:32px 26px; text-align:center; box-shadow:0 18px 40px -16px rgba(57,55,71,0.26); }
    @media print { .no-print { display:none !important; } body { background:#FFFFFF; } .card { box-shadow:none; border:none; padding:0; } }
    @media (max-width:640px) { .card { padding:18px 16px; } }
  </style>
</head>
<body>
  <header class="topbar no-print">
    <a href="/" style="display:inline-flex;align-items:center;gap:10px;">
      <svg width="30" height="30" viewBox="0 0 42 42" fill="none" aria-hidden="true">
        <circle cx="21" cy="21" r="19.5" stroke="#D1D1D1" stroke-opacity="0.55" stroke-width="1.4" />
        <circle cx="21" cy="21" r="8" fill="#2D2B38" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="1" />
        <path d="M21 7.5 L22.6 19.4 L34.5 21 L22.6 22.6 L21 34.5 L19.4 22.6 L7.5 21 L19.4 19.4 Z" fill="#F26F24" />
        <circle cx="21" cy="21" r="2.2" fill="#FFFFFF" />
      </svg>
      <span>HotGraphic Zodiac · ${ar ? "مثال التقرير الكامل" : "Full Sample Report"}</span>
    </a>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      <a class="btn btn-ghost" href="/sample?lang=${ar ? "en" : "ar"}">${ar ? "English Sample" : "النسخة العربية"}</a>
      <a class="btn btn-ghost" href="/api/zodiac/sample-pdf?lang=${ar ? "ar" : "en"}" download>${ar ? "تحميل PDF جاهز (A4)" : "Download Ready PDF (A4)"}</a>
      <a class="btn btn-orange" href="/${ar ? "" : "?lang=en"}">${ar ? "أنشئ تقريرك الخاص الآن" : "Generate Your Own Report"}</a>
    </div>
  </header>

  <main class="wrap">
    <div class="sample-ribbon no-print">
      <div style="flex:1;min-width:240px;">
        <div style="display:inline-block;background:#393747;color:#FFFFFF;font-size:0.76rem;font-weight:800;padding:4px 12px;border-radius:999px;margin-bottom:8px;">
          ${ar ? "التقرير الكامل بدون اختصار — مثال حقيقي 100% قبل الشراء" : "FULL UNABRIDGED REAL SAMPLE REPORT — SEE EVERYTHING BEFORE BUYING"}
        </div>
        <h1 style="margin:0 0 6px;font-size:1.38rem;color:#393747;">
          ${ar ? "التقرير الكامل الحقيقي لناصر الجبيلي (26 مايو 1992 · الجبيل الصناعية)" : "Complete Real Example: Nasser Al-Jubaili (May 26, 1992 · Jubail Industrial City, KSA)"}
        </h1>
        <p style="margin:0;font-size:0.9rem;color:#737373;">
          ${ar ? "هذا التقرير كامل 100% بجميع أقسامه الـ7 والكواكب العشرة والخريطة الفلكية وجدول المواقع ودليل التعامل — تماماً كما ستستلم تقريرك الشخصي!" : "This is the complete, unabridged 7-section report with the Astronomical Wheel, all 10 planets, Sun & Moon balance, Summaries, DOs/DON'Ts, and How-to-Deal Guide — identical to what you receive!"}
        </p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a class="btn" style="background:#FFFFFF;color:#393747;border:1px solid #D1D1D1;" href="/api/zodiac/sample-pdf?lang=${ar ? "ar" : "en"}" download>${ar ? "تحميل PDF (A4)" : "Download PDF (A4)"}</a>
        <a class="btn btn-orange" href="/${ar ? "" : "?lang=en"}">${ar ? "أنشئ تقريرك الآن" : "Get Your Report"}</a>
      </div>
    </div>

    <div class="hero">
      <div style="flex:1;min-width:240px;">
        <span class="pill" style="background:rgba(255,255,255,0.1);color:#FFFFFF;border-color:rgba(209,209,209,0.35);">${ar ? "نسخة مثال حقيقي كامل · التقرير الشخصي الشامل" : "FULL REAL SAMPLE · OFFICIAL CHARACTER PROFILE"}</span>
        <h2 style="margin:10px 0 6px;font-size:1.95rem;color:#FFFFFF;">${esc(r.subject?.name)}</h2>
        <div style="font-size:0.94rem;color:#D1D1D1;">
          ${esc(r.subject?.birthDate)} &nbsp;·&nbsp; ${esc(r.subject?.city)} &nbsp;·&nbsp; ${esc(r.subject?.birthTime || "")}
        </div>
        <div style="margin-top:8px;font-size:0.94rem;color:#FFFFFF;font-weight:700;">
          <span style="color:#F26F24;">●</span> ${ar ? "الشمس:" : "Sun:"} ${esc(sun?.sign || "")} &nbsp;·&nbsp; ${ar ? "القمر:" : "Moon:"} ${esc(moon?.sign || "")}
          ${revSum.count ? ` &nbsp;·&nbsp; ${revSum.avgRating}/5 (${revSum.count} ${ar ? "مراجعة موثّقة" : "verified reviews"})` : ""}
        </div>
      </div>
      <div style="max-width:120px;">${r.zodiacEmblemSvg || ""}</div>
    </div>

    <div class="card">
      ${r.aiWelcomeNote ? `<div class="box" style="background:#FFFFFF;border-color:#F26F24;margin-bottom:18px;"><strong>${ar ? "النبذة الشخصية الترحيبية:" : "Personal Welcome Note:"}</strong><p style="margin:6px 0 0;color:#737373;">${esc(r.aiWelcomeNote)}</p></div>` : ""}

      <div class="sec-h" style="margin-top:0;">1. ${esc(zo.title || (ar ? "نظرة شاملة على البرج والهوية" : "Zodiac Overview"))}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        ${zo.element ? `<span class="pill">${ar ? "العنصر:" : "Element:"} ${esc(zo.element)}</span>` : ""}
        ${zo.modality ? `<span class="pill">${ar ? "النمط:" : "Modality:"} ${esc(zo.modality)}</span>` : ""}
        ${zo.ruler ? `<span class="pill">${ar ? "الكوكب الحاكم:" : "Ruler:"} ${esc(zo.ruler)}</span>` : ""}
        ${zo.naturalHouse ? `<span class="pill">${ar ? "المنزل الطبيعي:" : "Natural House:"} ${esc(zo.naturalHouse)}</span>` : ""}
      </div>
      ${zo.nameMeaning ? `<div class="box" style="background:#FFFFFF;border-color:#393747;margin-bottom:12px;"><strong>${ar ? "جوهر البرج:" : "Sign Essence:"}</strong> ${esc(zo.nameMeaning)}</div>` : ""}
      <p style="font-size:0.96rem;color:#393747;">${esc(zo.overview || "")}</p>
      <div class="grid-2" style="margin-top:12px;">
        <div class="box" style="background:#FFFFFF;"><strong>${ar ? "نقاط القوة الأساسية:" : "Core Strengths:"}</strong><ul style="margin:6px 0 0;color:#737373;">${Array.isArray(zo.strengths) ? renderListItems(zo.strengths) : `<li>${esc(zo.strengths || "")}</li>`}</ul></div>
        <div class="box" style="background:#FFFFFF;">
          <strong>${ar ? "الموهبة الفريدة:" : "Unique Gift:"}</strong>
          <p style="margin:6px 0 10px;color:#737373;">${esc(zo.uniqueGift || "")}</p>
          ${zo.balancingSign ? `<div style="font-size:0.86rem;"><strong>${ar ? "البرج الموازن (180°):" : "180° Balancing Sign:"}</strong> ${esc(zo.balancingSign)}</div>` : ""}
          ${zo.harmoniousSigns ? `<div style="font-size:0.86rem;margin-top:4px;"><strong>${ar ? "الأبراج الأكثر انسجاماً:" : "Harmonious Signs:"}</strong> ${esc(zo.harmoniousSigns)}</div>` : ""}
        </div>
      </div>

      <div class="sec-h">2. ${ar ? "الخريطة الفلكية الكاملة وجدول الكواكب العشرة (Astronomical Natal Chart)" : "Full Astronomical Natal Chart Wheel & All 10 Planetary Positions"}</div>
      <div class="box" style="text-align:center;background:#FFFFFF;">${r.natalWheelSvg || ""}</div>
      <div style="overflow-x:auto;">
        <table class="pl-tbl">
          <thead>
            <tr>
              <th>${ar ? "الكوكب" : "Planet"}</th>
              <th>${ar ? "البرج" : "Sign"}</th>
              <th>${ar ? "الدرجة" : "Degree"}</th>
              <th>${ar ? "المنزل" : "House"}</th>
              <th>${ar ? "العنصر" : "Element"}</th>
            </tr>
          </thead>
          <tbody>${planetTableRows}</tbody>
        </table>
      </div>

      <div class="sec-h">3. ${esc(cc.title || (ar ? "الشخصية الخارجية (الشمس) والداخلية (القمر)" : "Outer (Sun) & Inner (Moon) Character"))}</div>
      ${cc.explanation ? `<p style="color:#737373;margin-top:0;">${esc(cc.explanation)}</p>` : ""}
      <div class="grid-2">
        ${renderCoreCard(cc.sun, "☀️", "#F26F24", ar)}
        ${renderCoreCard(cc.moon, "🌙", "#393747", ar)}
      </div>

      <div class="sec-h">4. ${esc(pbp.title || (ar ? "التحليل التفصيلي لجميع الكواكب من الأقوى تأثيراً" : "Complete Planet-by-Planet Breakdown (Strongest to Lowest)"))}</div>
      ${pbp.orderExplanation ? `<p style="color:#737373;margin-top:0;">${esc(pbp.orderExplanation)}</p>` : ""}
      <div class="grid-2">${planetCards}</div>

      <div class="sec-h">5. ${esc(sum.title || (ar ? "الملخصات التنفيذية للشخصية" : "Executive Character Summaries"))}</div>
      <div class="grid-3">
        <div class="box" style="background:#FFFFFF;"><strong>${ar ? "السمات الفريدة" : "Unique Features"}</strong><ul style="color:#737373;">${renderListItems(sum.uniqueFeatures)}</ul></div>
        <div class="box" style="background:#FFFFFF;border-top:3px solid #393747;"><strong>${ar ? "أبرز نقاط القوة" : "Core Strengths"}</strong><ul style="color:#737373;">${renderListItems(sum.strengths)}</ul></div>
        <div class="box" style="background:#FFFFFF;border-top:3px solid #F26F24;"><strong>${ar ? "مناطق التوازن والتطوير" : "Areas to Balance"}</strong><ul style="color:#737373;">${renderListItems(sum.minimizeOrBalance)}</ul></div>
      </div>
      ${sum.whereYouNeverStop ? `<div class="box" style="margin-top:14px;background:#393747;color:#FFFFFF;border-color:#393747;"><strong style="color:#F26F24;">${esc(sum.whereYouNeverStop.title || (ar ? "أين لا تتوقف طاقتك:" : "Where Your Drive Never Stops:"))}</strong><p style="margin:6px 0 0;color:#D1D1D1;">${esc(typeof sum.whereYouNeverStop === "string" ? sum.whereYouNeverStop : (sum.whereYouNeverStop.description || sum.whereYouNeverStop.text || ""))}</p></div>` : ""}

      <div class="sec-h">6. ${esc(dd.title || (ar ? "ما يُنصح به وما يُفضّل تجنّبه" : "Things to Do & Avoid"))}</div>
      <div class="grid-2">
        <div class="box" style="background:#FFFFFF;border:1.5px solid #393747;">
          <strong style="color:#393747;">✔ ${esc(dd.dosTitle || (ar ? "افعل" : "Things to Do"))}</strong>
          <ul style="color:#737373;">${renderListItems(dd.dos)}</ul>
        </div>
        <div class="box" style="background:rgba(242,111,36,0.05);border:1.5px solid #F26F24;">
          <strong style="color:#393747;">✖ ${esc(dd.dontsTitle || (ar ? "تجنّب" : "Things to Avoid"))}</strong>
          <ul style="color:#737373;">${renderListItems(dd.donts)}</ul>
        </div>
      </div>

      ${dealCards ? `<div class="sec-h">7. ${esc(htd.title || (ar ? "دليل التعامل الذكي مع هذه الشخصية" : "Complete How-to-Deal Guide"))}</div><div class="grid-2">${dealCards}</div>` : ""}
    </div>

    <div class="cta-foot no-print">
      <h2 style="margin:0 0 8px;color:#FFFFFF;">${ar ? "رأيت الطول والعمق الكامل بعينك — جاهز لتقريرك الشخصي؟" : "You've Seen the Full Unabridged Depth — Ready for Your Own Report?"}</h2>
      <p style="margin:0 auto 20px;max-width:640px;color:#D1D1D1;">
        ${ar ? "أنشئ تقريرك الفردي أو تقرير توافق شخصين مع المستشار الذكي وملف الذكاء الاصطناعي (.md) والطباعة PDF خلال ثوانٍ." : "Create your full personal profile or 2-person compatibility guide with the live AI Advisor, AI (.md) export, and PDF in seconds."}
      </p>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
        <a class="btn btn-orange" style="padding:13px 28px;font-size:0.98rem;" href="/">${ar ? "ابدأ إنشاء تقريرك الآن" : "Create Your Own Report Now"}</a>
        <a class="btn btn-ghost" style="padding:13px 20px;" href="/?tab=match">${ar ? "دليل توافق شخصين" : "2-Person Compatibility"}</a>
      </div>
    </div>
  </main>
</body>
</html>`;
}
