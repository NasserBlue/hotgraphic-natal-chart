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
    <div class="box" style="border-top:4px solid ${borderColor};background:#fff;">
      <h3 style="margin:0 0 6px;color:#393747;font-size:1.05rem;">${emoji} ${esc(core.roleTitle || core.heading || "")}</h3>
      ${core.signHeadline ? `<div style="font-size:0.86rem;font-weight:800;color:#F24F26;margin-bottom:8px;">${esc(core.signHeadline)}</div>` : ""}
      ${core.balanced ? `<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:9px;padding:9px 11px;margin-bottom:8px;font-size:0.88rem;"><strong style="color:#166534;">✔ ${esc(core.balanced.label || (ar ? "الحالة المتوازنة" : "Balanced"))}:</strong> ${esc(core.balanced.traits || "")} ${core.balanced.note ? `<div style="color:#475569;margin-top:3px;">${esc(core.balanced.note)}</div>` : ""}</div>` : ""}
      ${core.high ? `<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:9px;padding:9px 11px;margin-bottom:8px;font-size:0.88rem;"><strong style="color:#92400e;">⚡ ${esc(core.high.label || (ar ? "عند الارتفاع / المبالغة" : "When High / Overextended"))}:</strong> ${esc(core.high.traits || "")} ${core.high.note ? `<div style="color:#475569;margin-top:3px;">${esc(core.high.note)}</div>` : ""}</div>` : ""}
      ${core.low ? `<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:9px;padding:9px 11px;font-size:0.88rem;"><strong style="color:#334155;">🌙 ${esc(core.low.label || (ar ? "عند الانخفاض / الضغط" : "When Low / Stressed"))}:</strong> ${esc(core.low.traits || "")} ${core.low.note ? `<div style="color:#475569;margin-top:3px;">${esc(core.low.note)}</div>` : ""}</div>` : ""}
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
        <td style="color:#F24F26;font-weight:800;">${esc(p.sign)}</td>
        <td style="direction:ltr;">${esc(p.degree || "")}</td>
        <td>${esc(p.houseLabel || "")}</td>
        <td>${esc(p.element || "")}</td>
      </tr>`
    )
    .join("");

  const planetCards = (pbp.items || [])
    .map(
      (item, idx) => `
      <div class="box" style="border-top:3px solid #F24F26;background:#fff;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
          <strong style="color:#393747;font-size:0.98rem;">${idx + 1}. ${esc(item.placement || item.heading || `${item.planet || ""} — ${item.sign || ""}`)}</strong>
          ${item.strengthLabel ? `<span class="pill">${esc(item.strengthLabel)}</span>` : ""}
        </div>
        ${item.role ? `<div style="font-size:0.82rem;color:#F24F26;font-weight:700;margin-bottom:4px;">${esc(item.role)}</div>` : ""}
        <p style="margin:0;font-size:0.9rem;color:#334155;line-height:1.72;">${esc(item.mergedExplanation || item.description || item.text || "")}</p>
      </div>`
    )
    .join("");

  const dealCards = (htd.items || [])
    .map(
      (d) => `
      <div class="box" style="border-top:3px solid #393747;background:#fff;">
        <strong style="color:#393747;font-size:0.98rem;">${esc(d.label || d.title || d.heading || "")}</strong>
        <p style="margin:5px 0 0;font-size:0.9rem;color:#475569;line-height:1.7;">${esc(d.text || d.advice || d.description || "")}</p>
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
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet" />
  <style>
    :root { --orange:#F24F26; --purple:#393747; --purple-dark:#2c2a38; --bg:#f6f6f7; --border:#e2e8f0; --muted:#64748b; }
    * { box-sizing:border-box; }
    body { margin:0; background:var(--bg); color:var(--purple); font-family:${ar ? '"Tajawal",sans-serif' : '"Montserrat",sans-serif'}; line-height:1.78; }
    .topbar { position:sticky; top:0; z-index:40; background:var(--purple); color:#fff; border-bottom:4px solid var(--orange); padding:12px 20px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; box-shadow:0 4px 16px rgba(44,42,56,0.2); }
    .topbar a { color:#fff; text-decoration:none; font-weight:800; }
    .btn { display:inline-flex; align-items:center; gap:6px; border:none; border-radius:10px; padding:9px 16px; font-family:inherit; font-weight:800; font-size:0.88rem; cursor:pointer; text-decoration:none; }
    .btn-orange { background:var(--orange); color:#fff; }
    .btn-ghost { background:rgba(255,255,255,0.12); color:#fff; border:1px solid rgba(255,255,255,0.25); }
    .wrap { max-width:1000px; margin:20px auto; padding:0 14px 60px; }
    .sample-ribbon {
      background:linear-gradient(135deg,#fff3ef,#ffe4db); border:2px solid var(--orange); border-radius:16px;
      padding:18px 22px; margin-bottom:18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;
    }
    .card { background:#fff; border:1px solid var(--border); border-radius:16px; padding:26px 28px; box-shadow:0 6px 24px rgba(57,55,71,0.08); margin-bottom:18px; }
    .hero { background:linear-gradient(135deg,var(--purple),var(--purple-dark)); color:#fff; border-radius:16px; padding:26px 26px; border-bottom:5px solid var(--orange); margin-bottom:18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px; }
    .grid-2 { display:grid; grid-template-columns:repeat(auto-fit,minmax(290px,1fr)); gap:14px; }
    .grid-3 { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:14px; }
    .box { background:#f8fafc; border:1px solid var(--border); border-radius:12px; padding:15px 17px; }
    .sec-h { font-size:1.22rem; font-weight:900; color:var(--purple); border-bottom:2.5px solid #f1f5f9; padding-bottom:6px; margin:28px 0 14px; }
    .pill { display:inline-block; background:#fff3ef; color:var(--orange); border:1px solid #fecbb9; padding:2px 10px; border-radius:999px; font-weight:800; font-size:0.78rem; }
    table.pl-tbl { width:100%; border-collapse:collapse; font-size:0.9rem; margin-top:14px; background:#fff; border:1px solid var(--border); }
    table.pl-tbl th { background:var(--purple); color:#fff; padding:9px 10px; text-align:start; }
    table.pl-tbl td { padding:8px 10px; border-top:1px solid var(--border); }
    table.pl-tbl tbody tr:nth-child(even) { background:#f8fafc; }
    .cta-foot { background:linear-gradient(135deg,var(--purple),var(--purple-dark)); color:#fff; border-radius:18px; padding:28px 24px; text-align:center; border:2px solid var(--orange); }
    @media print { .no-print { display:none !important; } body { background:#fff; } .card { box-shadow:none; border:none; padding:0; } }
    @media (max-width:640px) { .card { padding:16px 14px; } }
  </style>
</head>
<body>
  <header class="topbar no-print">
    <a href="/">HotGraphic Zodiac · ${ar ? "مثال التقرير الكامل" : "Full Sample Report"}</a>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      <a class="btn btn-ghost" href="/sample?lang=${ar ? "en" : "ar"}">${ar ? "English Sample" : "النسخة العربية"}</a>
      <button class="btn btn-ghost" onclick="window.print()">🖨️ ${ar ? "طباعة / حفظ PDF" : "Print / Save PDF"}</button>
      <a class="btn btn-orange" href="/">🚀 ${ar ? "أنشئ تقريرك الخاص الآن" : "Generate Your Own Report"}</a>
    </div>
  </header>

  <main class="wrap">
    <div class="sample-ribbon no-print">
      <div style="flex:1;min-width:240px;">
        <div style="display:inline-block;background:#F24F26;color:#fff;font-size:0.78rem;font-weight:900;padding:3px 11px;border-radius:999px;margin-bottom:6px;">
          ${ar ? "👁️ التقرير الكامل بدون اختصار — مثال حقيقي 100% قبل الشراء" : "👁️ FULL UNABRIDGED REAL SAMPLE REPORT — SEE EVERYTHING BEFORE BUYING"}
        </div>
        <h1 style="margin:0 0 4px;font-size:1.32rem;color:#2c2a38;">
          ${ar ? "التقرير الكامل الحقيقي لناصر الجبيلي (26 مايو 1992 · الجبيل الصناعية)" : "Complete Real Example: Nasser Al-Jubaili (May 26, 1992 · Jubail Industrial City, KSA)"}
        </h1>
        <p style="margin:0;font-size:0.9rem;color:#7c2d12;">
          ${ar ? "هذا التقرير كامل 100% بجميع أقسامه الـ7 والكواكب العشرة والخريطة الفلكية وجدول المواقع ودليل التعامل — تماماً كما ستستلم تقريرك الشخصي!" : "This is the complete, unabridged 7-section report with the Astronomical Wheel, all 10 planets, Sun & Moon balance, Summaries, DOs/DON'Ts, and How-to-Deal Guide — identical to what you receive!"}
        </p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-ghost" style="background:#393747;color:#fff;" onclick="window.print()">🖨️ ${ar ? "حفظ PDF" : "Save PDF"}</button>
        <a class="btn btn-orange" href="/">🚀 ${ar ? "أنشئ تقريرك الآن" : "Get Your Report"}</a>
      </div>
    </div>

    <div class="hero">
      <div style="flex:1;min-width:240px;">
        <span class="pill" style="background:rgba(242,79,38,0.22);color:#ffb8a3;border-color:#F24F26;">${ar ? "نسخة مثال حقيقي كامل · التقرير الشخصي الشامل" : "FULL REAL SAMPLE · OFFICIAL CHARACTER PROFILE"}</span>
        <h2 style="margin:8px 0 4px;font-size:1.85rem;color:#fff;">${esc(r.subject?.name)}</h2>
        <div style="font-size:0.94rem;color:#e2e8f0;">
          📅 ${esc(r.subject?.birthDate)} &nbsp;·&nbsp; 📍 ${esc(r.subject?.city)} &nbsp;·&nbsp; 🕒 ${esc(r.subject?.birthTime || "")}
        </div>
        <div style="margin-top:8px;font-size:0.94rem;color:#fde68a;font-weight:700;">
          ☀️ ${ar ? "الشمس:" : "Sun:"} ${esc(sun?.sign || "")} &nbsp;·&nbsp; 🌙 ${ar ? "القمر:" : "Moon:"} ${esc(moon?.sign || "")}
          ${revSum.count ? ` &nbsp;·&nbsp; ⭐ ${revSum.avgRating}/5 (${revSum.count} ${ar ? "مراجعة موثّقة" : "verified reviews"})` : ""}
        </div>
      </div>
      <div style="max-width:115px;">${r.zodiacEmblemSvg || ""}</div>
    </div>

    <div class="card">
      ${r.aiWelcomeNote ? `<div class="box" style="background:#fff3ef;border-color:#fecbb9;margin-bottom:18px;"><strong>✨ ${ar ? "النبذة الشخصية الترحيبية:" : "Personal Welcome Note:"}</strong><p style="margin:6px 0 0;">${esc(r.aiWelcomeNote)}</p></div>` : ""}

      <div class="sec-h" style="margin-top:0;">1. ${esc(zo.title || (ar ? "نظرة شاملة على البرج والهوية" : "Zodiac Overview"))}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        ${zo.element ? `<span class="pill">${ar ? "العنصر:" : "Element:"} ${esc(zo.element)}</span>` : ""}
        ${zo.modality ? `<span class="pill">${ar ? "النمط:" : "Modality:"} ${esc(zo.modality)}</span>` : ""}
        ${zo.ruler ? `<span class="pill">${ar ? "الكوكب الحاكم:" : "Ruler:"} ${esc(zo.ruler)}</span>` : ""}
        ${zo.naturalHouse ? `<span class="pill">${ar ? "المنزل الطبيعي:" : "Natural House:"} ${esc(zo.naturalHouse)}</span>` : ""}
      </div>
      ${zo.nameMeaning ? `<div class="box" style="background:#fffbeb;border-color:#fde68a;margin-bottom:12px;"><strong>💎 ${ar ? "جوهر البرج:" : "Sign Essence:"}</strong> ${esc(zo.nameMeaning)}</div>` : ""}
      <p style="font-size:0.96rem;">${esc(zo.overview || "")}</p>
      <div class="grid-2" style="margin-top:12px;">
        <div class="box"><strong>🌟 ${ar ? "نقاط القوة الأساسية:" : "Core Strengths:"}</strong><ul style="margin:6px 0 0;">${Array.isArray(zo.strengths) ? renderListItems(zo.strengths) : `<li>${esc(zo.strengths || "")}</li>`}</ul></div>
        <div class="box">
          <strong>🎁 ${ar ? "الموهبة الفريدة:" : "Unique Gift:"}</strong>
          <p style="margin:6px 0 10px;">${esc(zo.uniqueGift || "")}</p>
          ${zo.balancingSign ? `<div style="font-size:0.86rem;"><strong>⚖️ ${ar ? "البرج الموازن (180°):" : "180° Balancing Sign:"}</strong> ${esc(zo.balancingSign)}</div>` : ""}
          ${zo.harmoniousSigns ? `<div style="font-size:0.86rem;margin-top:4px;"><strong>✨ ${ar ? "الأبراج الأكثر انسجاماً:" : "Harmonious Signs:"}</strong> ${esc(zo.harmoniousSigns)}</div>` : ""}
        </div>
      </div>

      <div class="sec-h">2. ${ar ? "الخريطة الفلكية الكاملة وجدول الكواكب العشرة (Astronomical Natal Chart)" : "Full Astronomical Natal Chart Wheel & All 10 Planetary Positions"}</div>
      <div class="box" style="text-align:center;background:#fff;">${r.natalWheelSvg || ""}</div>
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
      ${cc.explanation ? `<p style="color:#475569;margin-top:0;">${esc(cc.explanation)}</p>` : ""}
      <div class="grid-2">
        ${renderCoreCard(cc.sun, "☀️", "#F24F26", ar)}
        ${renderCoreCard(cc.moon, "🌙", "#393747", ar)}
      </div>

      <div class="sec-h">4. ${esc(pbp.title || (ar ? "التحليل التفصيلي لجميع الكواكب من الأقوى تأثيراً" : "Complete Planet-by-Planet Breakdown (Strongest to Lowest)"))}</div>
      ${pbp.orderExplanation ? `<p style="color:#475569;margin-top:0;">${esc(pbp.orderExplanation)}</p>` : ""}
      <div class="grid-2">${planetCards}</div>

      <div class="sec-h">5. ${esc(sum.title || (ar ? "الملخصات التنفيذية للشخصية" : "Executive Character Summaries"))}</div>
      <div class="grid-3">
        <div class="box"><strong>✨ ${ar ? "السمات الفريدة" : "Unique Features"}</strong><ul>${renderListItems(sum.uniqueFeatures)}</ul></div>
        <div class="box" style="background:#f0fdf4;border-color:#bbf7d0;"><strong>💪 ${ar ? "أبرز نقاط القوة" : "Core Strengths"}</strong><ul>${renderListItems(sum.strengths)}</ul></div>
        <div class="box" style="background:#fffbeb;border-color:#fde68a;"><strong>⚖️ ${ar ? "مناطق التوازن والتطوير" : "Areas to Balance"}</strong><ul>${renderListItems(sum.minimizeOrBalance)}</ul></div>
      </div>
      ${sum.whereYouNeverStop ? `<div class="box" style="margin-top:14px;background:#fff3ef;border-color:#fecbb9;"><strong>🔥 ${esc(sum.whereYouNeverStop.title || (ar ? "أين لا تتوقف طاقتك:" : "Where Your Drive Never Stops:"))}</strong><p style="margin:6px 0 0;">${esc(typeof sum.whereYouNeverStop === "string" ? sum.whereYouNeverStop : (sum.whereYouNeverStop.description || sum.whereYouNeverStop.text || ""))}</p></div>` : ""}

      <div class="sec-h">6. ${esc(dd.title || (ar ? "ما يُنصح به وما يُفضّل تجنّبه" : "Things to Do & Avoid"))}</div>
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

      ${dealCards ? `<div class="sec-h">7. ${esc(htd.title || (ar ? "دليل التعامل الذكي مع هذه الشخصية" : "Complete How-to-Deal Guide"))}</div><div class="grid-2">${dealCards}</div>` : ""}
    </div>

    <div class="cta-foot no-print">
      <h2 style="margin:0 0 8px;color:#fff;">${ar ? "رأيت الطول والعمق الكامل بعينك — جاهز لتقريرك الشخصي؟" : "You've Seen the Full Unabridged Depth — Ready for Your Own Report?"}</h2>
      <p style="margin:0 auto 18px;max-width:640px;color:#e2e8f0;">
        ${ar ? "أنشئ تقريرك الفردي أو تقرير توافق شخصين مع المستشار الذكي وملف الذكاء الاصطناعي (.md) والطباعة PDF خلال ثوانٍ." : "Create your full personal profile or 2-person compatibility guide with the live AI Advisor, AI (.md) export, and PDF in seconds."}
      </p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        <a class="btn btn-orange" style="padding:13px 28px;font-size:1rem;" href="/">🚀 ${ar ? "ابدأ إنشاء تقريرك الآن" : "Create Your Own Report Now"}</a>
        <a class="btn btn-ghost" style="padding:13px 20px;" href="/?tab=match">🤝 ${ar ? "دليل توافق شخصين" : "2-Person Compatibility"}</a>
      </div>
    </div>
  </main>
</body>
</html>`;
}
