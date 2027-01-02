import { ICONS } from "../icons.js";

export function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeSvg(svg) {
  const raw = String(svg || "");
  if (!raw.trim().toLowerCase().startsWith("<svg")) return "";
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

function renderList(items) {
  if (!Array.isArray(items) || !items.length) return "";
  return `<ul class="rep-list">${items.map((x) => {
    if (typeof x === "string") return `<li>${esc(x)}</li>`;
    const title = x.title || x.label || x.point || "";
    const detail = x.detail || x.explanation || x.text || x.description || "";
    return `<li>${title ? `<strong>${esc(title)}:</strong> ` : ""}${esc(detail)}</li>`;
  }).join("")}</ul>`;
}

export function renderReportHtml(report, lang = "ar", { offline = false } = {}) {
  const ar = lang === "ar";
  if (!report) return "";
  const isCompat = report.type === "compatibility";

  const offlinePill = offline
    ? `<div class="offline-tag" style="margin-bottom:10px;">${ICONS.offline}<span>${ar ? "نسخة محفوظة للعمل بدون إنترنت" : "Offline Saved Copy"}</span></div>`
    : "";

  if (isCompat) {
    const a = report.personA || {};
    const b = report.personB || {};
    const rel = report.relationshipLabel || report.relationshipType || "";
    const chem = report.coreChemistry?.summary || report.overview || "";
    const balance = report.balanceAndFlow || [];
    const diff = report.differentInterests || [];
    const avoidA = report.avoidToKeepA || report.avoidByBForA || [];
    const avoidB = report.avoidToKeepB || report.avoidByAForB || [];
    const gains = report.mutualGains || [];

    return `
      <div class="report-body">
        ${offlinePill}
        <div class="report-hero">
          <h2>${esc(a.name || "A")} &amp; ${esc(b.name || "B")}</h2>
          <p>${esc(rel || (ar ? "دليل التوافق الإيجابي لشخصين" : "Two-Person Positive Compatibility Guide"))}</p>
          <div class="sign-row">
            ${a.sunSign ? `<span class="sign-badge">${esc(a.name || "A")}: ${esc(a.sunSign)}</span>` : ""}
            ${b.sunSign ? `<span class="sign-badge">${esc(b.name || "B")}: ${esc(b.sunSign)}</span>` : ""}
          </div>
        </div>

        <div class="chip-scroll" style="margin-bottom:12px;">
          <a class="chip" href="#sec-chem" style="text-decoration:none;">${ar ? "الكيمياء" : "Chemistry"}</a>
          <a class="chip" href="#sec-bal" style="text-decoration:none;">${ar ? "التوازن" : "Balance"}</a>
          <a class="chip" href="#sec-prot" style="text-decoration:none;">${ar ? "حماية العلاقة" : "Protection"}</a>
          <a class="chip" href="#sec-gains" style="text-decoration:none;">${ar ? "فرص التكامل" : "Mutual Gains"}</a>
        </div>

        ${chem ? `<section class="rep-section" id="sec-chem"><h3>${ar ? "الكيمياء الأساسية بينكما" : "Core Chemistry"}</h3><p style="margin:0;">${esc(chem)}</p></section>` : ""}
        ${balance.length ? `<section class="rep-section" id="sec-bal"><h3>${ar ? "نقاط التوازن والتناغم" : "Balance & Flow Highlights"}</h3>${renderList(balance)}</section>` : ""}
        ${diff.length ? `<section class="rep-section"><h3>${ar ? "إدارة الاختلافات بوعي" : "Navigating Different Interests"}</h3>${renderList(diff)}</section>` : ""}
        ${(avoidA.length || avoidB.length) ? `
          <section class="rep-section" id="sec-prot">
            <h3>${ar ? "دليل حماية العلاقة" : "Protective Guidance"}</h3>
            ${avoidA.length ? `<div style="font-weight:800;margin-bottom:6px;">${ar ? `للحفاظ على ${esc(a.name || "الشخص الأول")}:` : `To keep ${esc(a.name || "Person A")} thriving:`}</div>${renderList(avoidA)}` : ""}
            ${avoidB.length ? `<div style="font-weight:800;margin:10px 0 6px;">${ar ? `للحفاظ على ${esc(b.name || "الشخص الثاني")}:` : `To keep ${esc(b.name || "Person B")} thriving:`}</div>${renderList(avoidB)}` : ""}
          </section>` : ""}
        ${gains.length ? `<section class="rep-section" id="sec-gains"><h3>${ar ? "فرص النمو والنجاح المشترك" : "Mutual-Gain Opportunities"}</h3>${renderList(gains)}</section>` : ""}

        <div class="rep-section" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <span style="font-size:0.8rem;color:var(--muted);">${ar ? "تحليل للتأمل الذاتي والفهم الشخصي فقط." : "For self-reflection and personal insight only."}</span>
          <button type="button" class="btn btn-quiet" data-act="report-ai">${ICONS.flag}<span>${ar ? "الإبلاغ عن ملاحظة في الرد" : "Report AI Response"}</span></button>
        </div>
      </div>`;
  }

  // Single Character Profile
  const sub = report.subject || {};
  const sun = report.sunSign || report.astrology?.sunSign || sub.sunSign || "";
  const moon = report.moonSign || report.astrology?.moonSign || sub.moonSign || "";
  const summary = report.executiveSummary || report.overview || report.summary || "";
  const wheel = sanitizeSvg(report.natalWheelSvg || report.chartSvg || "");
  const planets = report.planetAnalyses || report.planets || report.placements || [];
  const strengths = report.strengths || report.keyStrengths || [];
  const dos = report.thingsToDo || report.dos || [];
  const avoid = report.thingsToAvoid || report.donts || [];
  const howToDeal = report.howToDeal || report.communicationGuide || [];

  return `
    <div class="report-body">
      ${offlinePill}
      <div class="report-hero">
        <h2>${esc(sub.name || (ar ? "تقرير الشخصية الفلكي" : "Character Profile"))}</h2>
        <p>${esc([sub.birthDate, sub.city].filter(Boolean).join(" · "))}</p>
        <div class="sign-row">
          ${sun ? `<span class="sign-badge">${ar ? "الشمس:" : "Sun:"} ${esc(sun)}</span>` : ""}
          ${moon ? `<span class="sign-badge">${ar ? "القمر:" : "Moon:"} ${esc(moon)}</span>` : ""}
        </div>
      </div>

      <div class="chip-scroll" style="margin-bottom:12px;">
        <a class="chip" href="#sec-sum" style="text-decoration:none;">${ar ? "الملخص" : "Summary"}</a>
        ${wheel ? `<a class="chip" href="#sec-wheel" style="text-decoration:none;">${ar ? "الخريطة" : "Chart"}</a>` : ""}
        ${planets.length ? `<a class="chip" href="#sec-planets" style="text-decoration:none;">${ar ? "الكواكب" : "Planets"}</a>` : ""}
        <a class="chip" href="#sec-deal" style="text-decoration:none;">${ar ? "دليل التعامل" : "How to Deal"}</a>
      </div>

      ${summary ? `<section class="rep-section" id="sec-sum"><h3>${ar ? "الملخص التنفيذي للشخصية" : "Executive Character Summary"}</h3><p style="margin:0;">${esc(summary)}</p></section>` : ""}
      ${wheel ? `<section class="wheel-wrap" id="sec-wheel">${wheel}</section>` : ""}

      ${planets.length ? `
        <section class="rep-section" id="sec-planets">
          <h3>${ar ? "مواقع الكواكب العشرة وتأثيرها" : "10 Planetary Placements"}</h3>
          ${planets.map((p) => `
            <div class="planet-item">
              <div style="font-weight:800;font-size:0.92rem;">${esc(p.planet || p.name || "")} ${p.sign ? `— ${esc(p.sign)}` : ""} ${p.degree ? `<span style="color:var(--muted);font-weight:600;">(${esc(p.degree)})</span>` : ""}</div>
              ${p.insight || p.meaning || p.summary ? `<div style="font-size:0.88rem;color:#474457;margin-top:3px;">${esc(p.insight || p.meaning || p.summary)}</div>` : ""}
            </div>`).join("")}
        </section>` : ""}

      ${strengths.length ? `<section class="rep-section"><h3>${ar ? "نقاط القوة البارزة" : "Core Strengths"}</h3>${renderList(strengths)}</section>` : ""}

      ${(dos.length || avoid.length) ? `
        <section class="rep-section" id="sec-deal">
          <h3>${ar ? "ما يُنصح به وما يُفضّل تجنّبه" : "Do's & Avoid"}</h3>
          ${dos.length ? `<div style="font-weight:800;color:var(--ok);margin-bottom:6px;">${ar ? "افعل هذا:" : "Do:"}</div>${renderList(dos)}` : ""}
          ${avoid.length ? `<div style="font-weight:800;color:var(--warn);margin:10px 0 6px;">${ar ? "تجنّب هذا:" : "Avoid:"}</div>${renderList(avoid)}` : ""}
        </section>` : ""}

      ${howToDeal.length ? `<section class="rep-section"><h3>${ar ? "دليل التعامل والتواصل" : "How to Deal & Communicate"}</h3>${typeof howToDeal === "string" ? `<p style="margin:0;">${esc(howToDeal)}</p>` : renderList(howToDeal)}</section>` : ""}

      <div class="rep-section" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <button type="button" class="btn btn-quiet" data-act="compare-from-report">${ICONS.share}<span>${ar ? "مقارنة التوافق مع شخص آخر" : "Compare With Someone"}</span></button>
        <button type="button" class="btn btn-quiet" data-act="report-ai">${ICONS.flag}<span>${ar ? "الإبلاغ عن ملاحظة في الرد" : "Report AI Response"}</span></button>
      </div>
    </div>`;
}
