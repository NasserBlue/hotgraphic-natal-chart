/**
 * HotGraphic SEO Content & Interactive AI Article Engine (v2 Visual + Interactive + Internal Backlinks)
 * - 12 built-in bilingual Zodiac Character Guide pages (/zodiac/:sign) with custom SVG visuals & FAQ accordions
 * - Dynamic Articles Hub (/articles & /articles/:slug) backed by Supabase (with local fallback)
 * - Auto-generated Hero Illustration SVG + 4-Element / Sun-Moon Visual Infographic on every article
 * - Interactive click-to-reveal <details class="faq-item"> Q&A accordions + Google FAQPage JSON-LD schema
 * - Rich internal linking & backlinks (auto-links zodiac signs, related articles, Asset #1, Asset #2 & HotGraphic Store)
 * - Live Gemini 3.5 Flash AI Article Generator (3-pool fast failover, 650–900 rich words)
 */

import { SIGNS } from "./natal-data.js";
import { callAiChat, hasAnyAiKey } from "./ai-failover.js";

function escHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function slugify(text) {
  const cleaned = String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || `article-${Date.now().toString(36)}`;
}

function detectSignsInText(text) {
  const src = String(text || "").toLowerCase();
  const matched = [];
  for (const s of SIGNS) {
    const arName = s.ar.name;
    const enName = s.en.name.toLowerCase();
    if (src.includes(arName) || src.includes(enName)) {
      matched.push(s);
    }
  }
  return matched;
}

/**
 * Generates a crisp branded Hero Illustration SVG tailored to the article's zodiac sign(s) or topic.
 */
function buildArticleHeroSvg({ title, signs = [], ar = true, readMin = 4 }) {
  const s1 = signs[0] || null;
  const s2 = signs[1] || null;
  const subLabel = s1 && s2
    ? (ar ? `${s1.ar.name} (${s1.ar.element}) ⇄ ${s2.ar.name} (${s2.ar.element}) · قراءة ${readMin} دقائق` : `${s1.en.name} (${s1.en.element}) ⇄ ${s2.en.name} (${s2.en.element}) · ${readMin} min read`)
    : s1
      ? (ar ? `برج ${s1.ar.name} · ${s1.ar.dates} · عنصر ${s1.ar.element} · قراءة ${readMin} دقائق` : `${s1.en.name} · ${s1.en.dates} · ${s1.en.element} · ${readMin} min read`)
      : (ar ? `دليل HotGraphic الشامل لتحليل الشخصية والأبراج · قراءة ${readMin} دقائق` : `HotGraphic Practical Zodiac & Character Guide · ${readMin} min read`);

  const shortTitle = escHtml(String(title || "").slice(0, 62));

  if (s1 && s2) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 215" role="img" aria-label="${shortTitle}" style="width:100%;height:auto;border-radius:16px;display:block;margin:14px 0 22px;direction:ltr;">
      <defs><linearGradient id="hgHeroG" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#393747"/><stop offset="100%" stop-color="#2D2B38"/></linearGradient></defs>
      <rect width="820" height="215" rx="16" fill="url(#hgHeroG)"/>
      <rect x="10" y="10" width="800" height="195" rx="11" fill="none" stroke="#D1D1D1" stroke-opacity="0.24" stroke-width="1"/>
      <circle cx="235" cy="96" r="46" fill="none" stroke="#FFFFFF" stroke-opacity="0.25" stroke-width="1.2"/>
      <circle cx="235" cy="96" r="41" fill="#2D2B38" stroke="#F26F24" stroke-width="2.5"/>
      <text x="235" y="106" text-anchor="middle" fill="#FFFFFF" font-size="34">${s1.symbol}</text>
      <text x="235" y="158" text-anchor="middle" fill="#FFFFFF" font-size="13.5" font-weight="700" font-family="${ar ? "'Janna LT', 'Tajawal', sans-serif" : "'Basic Sans Heavy', 'Basic Sans', 'Plus Jakarta Sans', sans-serif"}">${ar ? `برج ${s1.ar.name}` : s1.en.name}</text>
      <line x1="292" y1="96" x2="528" y2="96" stroke="#D1D1D1" stroke-width="1.6" stroke-dasharray="5,5" opacity="0.7"/>
      <circle cx="410" cy="96" r="24" fill="#F26F24" stroke="#FFFFFF" stroke-width="2"/>
      <text x="410" y="104" text-anchor="middle" fill="#FFFFFF" font-size="20" font-weight="800">⇄</text>
      <circle cx="585" cy="96" r="46" fill="none" stroke="#FFFFFF" stroke-opacity="0.25" stroke-width="1.2"/>
      <circle cx="585" cy="96" r="41" fill="#2D2B38" stroke="#F26F24" stroke-width="2.5"/>
      <text x="585" y="106" text-anchor="middle" fill="#FFFFFF" font-size="34">${s2.symbol}</text>
      <text x="585" y="158" text-anchor="middle" fill="#FFFFFF" font-size="13.5" font-weight="700" font-family="${ar ? "'Janna LT', 'Tajawal', sans-serif" : "'Basic Sans Heavy', 'Basic Sans', 'Plus Jakarta Sans', sans-serif"}">${ar ? `برج ${s2.ar.name}` : s2.en.name}</text>
      <text x="410" y="190" text-anchor="middle" fill="#D1D1D1" font-size="12.5" font-family="${ar ? "'Janna LT', 'Tajawal', sans-serif" : "'Basic Sans', 'Plus Jakarta Sans', sans-serif"}">${escHtml(subLabel)}</text>
    </svg>`;
  }

  const centerSymbol = s1 ? s1.symbol : "✦";
  const ringGlyphs = SIGNS.map((s, idx) => {
    const angle = (idx * 30 - 90) * (Math.PI / 180);
    const x = 130 + 68 * Math.cos(angle);
    const y = 104 + 68 * Math.sin(angle);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="${s1 && s.key === s1.key ? "#F26F24" : "#D1D1D1"}" fill-opacity="${s1 && s.key === s1.key ? "1" : "0.55"}" font-size="${s1 && s.key === s1.key ? "15" : "11"}">${s.symbol}</text>`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 215" role="img" aria-label="${shortTitle}" style="width:100%;height:auto;border-radius:16px;display:block;margin:14px 0 22px;direction:ltr;">
    <defs><linearGradient id="hgHeroS" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#393747"/><stop offset="100%" stop-color="#2D2B38"/></linearGradient></defs>
    <rect width="820" height="215" rx="16" fill="url(#hgHeroS)"/>
    <rect x="10" y="10" width="800" height="195" rx="11" fill="none" stroke="#D1D1D1" stroke-opacity="0.24" stroke-width="1"/>
    <circle cx="130" cy="106" r="82" fill="none" stroke="#D1D1D1" stroke-opacity="0.3" stroke-width="1.2" stroke-dasharray="4,4"/>
    <circle cx="130" cy="106" r="46" fill="#2D2B38" stroke="#F26F24" stroke-width="2.5"/>
    ${ringGlyphs}
    <text x="130" y="118" text-anchor="middle" fill="#FFFFFF" font-size="38">${centerSymbol}</text>
    <rect x="245" y="40" width="166" height="26" rx="13" fill="rgba(255,255,255,0.08)" stroke="#D1D1D1" stroke-opacity="0.45" stroke-width="1"/>
    <text x="328" y="57" text-anchor="middle" fill="#FFFFFF" font-size="11.5" font-weight="700" font-family="'Basic Sans Heavy', 'Basic Sans', 'Plus Jakarta Sans', sans-serif">HotGraphic Official Guide</text>
    <text x="245" y="106" text-anchor="start" fill="#FFFFFF" font-size="18.5" font-weight="700" font-family="${ar ? "'Janna LT', 'Tajawal', sans-serif" : "'Basic Sans Heavy', 'Basic Sans', 'Plus Jakarta Sans', sans-serif"}">${shortTitle}</text>
    <text x="245" y="140" text-anchor="start" fill="#D1D1D1" font-size="13" font-family="${ar ? "'Janna LT', 'Tajawal', sans-serif" : "'Basic Sans', 'Plus Jakarta Sans', sans-serif"}">${escHtml(subLabel)}</text>
    <text x="245" y="172" text-anchor="start" fill="#F26F24" font-size="12" font-weight="700" font-family="${ar ? "'Janna LT', 'Tajawal', sans-serif" : "'Basic Sans', 'Plus Jakarta Sans', sans-serif"}">${ar ? "الشمس (الخارجي) · القمر (الداخلي) · الكواكب العشرة · التوافق الإيجابي" : "Outer Sun · Inner Moon · 10-Planet Natal Chart · Positive Compatibility"}</text>
  </svg>`;
}

/**
 * Mid-article visual infographic explaining the 4 Elements + Outer Sun / Inner Moon at a glance.
 */
function buildConceptVisualHtml(ar = true) {
  return `
    <figure class="visual-box" aria-label="${ar ? "رسم توضيحي للعناصر الأربعة والشخصية الخارجية والداخلية" : "Visual Guide to the 4 Elements & Outer vs Inner Personality"}">
      <div class="visual-head">${ar ? "🎨 ملخص بصري سريع: كيف نفهم الشخصية من الخريطة الفلكية؟" : "🎨 Quick Visual Guide: How Character & Compatibility Work"}</div>
      <div class="el-grid">
        <div class="el-card"><span class="el-ico">💨</span><strong>${ar ? "الهوائي · أهل الفكر" : "Air · Thinkers"}</strong><small>${ar ? "الحوار، الفضول، الأفكار (ينسجم مع الناري)" : "Dialogue, curiosity, ideas (clicks with Fire)"}</small></div>
        <div class="el-card"><span class="el-ico">🔥</span><strong>${ar ? "الناري · أهل الطاقة" : "Fire · Energy"}</strong><small>${ar ? "الحماس، المبادرة، الشجاعة (ينسجم مع الهوائي)" : "Drive, enthusiasm, courage (clicks with Air)"}</small></div>
        <div class="el-card"><span class="el-ico">🌍</span><strong>${ar ? "الترابي · أهل الأمان" : "Earth · Security"}</strong><small>${ar ? "الاستقرار، العملية، الثبات (ينسجم مع المائي)" : "Stability, reliability, grounding (clicks with Water)"}</small></div>
        <div class="el-card"><span class="el-ico">💧</span><strong>${ar ? "المائي · أهل المشاعر" : "Water · Feelings"}</strong><small>${ar ? "العمق، الحدس، الاحتواء (ينسجم مع الترابي)" : "Empathy, depth, intuition (clicks with Earth)"}</small></div>
      </div>
      <div class="sun-moon-strip">
        <span>☀️ <strong>${ar ? "الشمس:" : "Sun:"}</strong> ${ar ? "الشخصية الخارجية وأسلوب الحضور أمام الناس" : "Outer personality & how others first experience you"}</span>
        <span>🌙 <strong>${ar ? "القمر:" : "Moon:"}</strong> ${ar ? "الشخصية الداخلية ومشاعر البيت والأمان العاطفي" : "Inner heart, private recharge & emotional safety"}</span>
      </div>
    </figure>`;
}

/**
 * Safely injects contextual internal links into HTML paragraphs (without touching existing <a> tags or headings).
 */
function autoLinkArticleHtml(html, currentSignKey = "", ar = true) {
  if (!html) return "";
  const linkedSigns = new Set(currentSignKey ? [currentSignKey.toLowerCase()] : []);
  // Split by HTML tags so we ONLY transform plain text outside <a>...</a> and <h1>..<h3>
  const tokens = String(html).split(/(<[^>]+>)/g);
  let insideAnchor = false;
  let insideHeading = false;
  let insideSummary = false;
  let linkedAnalyzer = false;
  let linkedMatch = false;

  return tokens
    .map((tok) => {
      if (tok.startsWith("<")) {
        if (/^<a\b/i.test(tok)) insideAnchor = true;
        else if (/^<\/a>/i.test(tok)) insideAnchor = false;
        else if (/^<h[1-6]\b/i.test(tok)) insideHeading = true;
        else if (/^<\/h[1-6]>/i.test(tok)) insideHeading = false;
        else if (/^<summary\b/i.test(tok)) insideSummary = true;
        else if (/^<\/summary>/i.test(tok)) insideSummary = false;
        return tok;
      }
      if (insideAnchor || insideHeading || insideSummary || !tok.trim()) return tok;

      let out = tok;
      // Link each mentioned zodiac sign ONCE to its official guide page
      for (const s of SIGNS) {
        const key = s.key.toLowerCase();
        if (linkedSigns.has(key)) continue;
        const targetText = ar ? `برج ${s.ar.name}` : s.en.name;
        const rx = ar ? new RegExp(targetText) : new RegExp(`\\b${targetText}\\b`);
        if (rx.test(out)) {
          out = out.replace(rx, `<a class="inline-link" href="/zodiac/${key}${ar ? "" : "?lang=en"}">${targetText}</a>`);
          linkedSigns.add(key);
        }
      }
      // Link first mention of Natal Chart / Compatibility tool
      if (ar) {
        if (!linkedAnalyzer && /الخريطة الفلكية/.test(out)) {
          out = out.replace(/الخريطة الفلكية/, `<a class="inline-link" href="/">الخريطة الفلكية</a>`);
          linkedAnalyzer = true;
        }
        if (!linkedMatch && /توافق الأبراج/.test(out)) {
          out = out.replace(/توافق الأبراج/, `<a class="inline-link" href="/?tab=match">توافق الأبراج</a>`);
          linkedMatch = true;
        }
      } else {
        if (!linkedAnalyzer && /\bnatal chart\b/i.test(out)) {
          out = out.replace(/\bnatal chart\b/i, (m) => `<a class="inline-link" href="/">${m}</a>`);
          linkedAnalyzer = true;
        }
        if (!linkedMatch && /\bcompatibility\b/i.test(out)) {
          out = out.replace(/\bcompatibility\b/i, (m) => `<a class="inline-link" href="/?tab=match">${m}</a>`);
          linkedMatch = true;
        }
      }
      return out;
    })
    .join("");
}

/**
 * Extracts <details class="faq-item"> Q&A pairs for Google FAQPage rich-snippet JSON-LD schema.
 */
function extractFaqSchemaItems(html) {
  const items = [];
  const rx = /<details[^>]*class="[^"]*faq-item[^"]*"[^>]*>[\s\S]*?<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;
  let m;
  while ((m = rx.exec(String(html || ""))) !== null) {
    const q = m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const a = m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (q.length > 5 && a.length > 10) {
      items.push({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a }
      });
    }
  }
  return items;
}

function buildDefaultInteractiveFaq(topic, ar = true) {
  const cleanTopic = escHtml(topic || (ar ? "تحليل الشخصية والأبراج" : "Zodiac & Character Analysis"));
  if (!ar) {
    return `
      <h2>Frequently Asked Questions (Click to Reveal)</h2>
      <div class="faq-list">
        <details class="faq-item" open>
          <summary>Why isn't the Sun sign alone enough to understand someone's full character?</summary>
          <div class="faq-ans">Your Sun sign reflects your outer personality, while your Moon sign reflects your inner emotional world and all 10 planets reveal communication, drive, and values. You can see all 10 placements free in your <a class="inline-link" href="/">HotGraphic Character Profile</a>.</div>
        </details>
        <details class="faq-item">
          <summary>How does HotGraphic measure compatibility between two people without negative scores?</summary>
          <div class="faq-ans">Instead of rigid percentages, our <a class="inline-link" href="/?tab=match">Two-Person Compatibility Guide</a> looks at 180° balancing traits, Air/Fire & Earth/Water natural flow, and gives practical everyday examples so both people understand each other better.</div>
        </details>
        <details class="faq-item">
          <summary>Can I try both the Character Profile and Compatibility Guide for free?</summary>
          <div class="faq-ans">Yes! Sign in with Google on <a class="inline-link" href="/">chart.hotgraphicksa.com</a> to receive <strong>2 Free Character Reports + 1 Free Compatibility Match</strong> instantly.</div>
        </details>
      </div>`;
  }
  return `
    <h2>الأسئلة الشائعة حول ${cleanTopic} (اضغط على السؤال لعرض الإجابة)</h2>
    <div class="faq-list">
      <details class="faq-item" open>
        <summary>لماذا لا يكفي برج الشمس وحده لفهم الشخصية بالكامل؟</summary>
        <div class="faq-ans">برج الشمس يعكس الشخصية الخارجية أمام الناس فقط، بينما يكشف القمر عن العالم الداخلي والمشاعر العميقة وتوضح الكواكب العشرة أسلوب الحوار والحماس والعلاقات. يمكنك استخراجها فوراً عبر <a class="inline-link" href="/">أداة تحليل الشخصية والخريطة الفلكية</a>.</div>
      </details>
      <details class="faq-item">
        <summary>كيف تقيس أداة HotGraphic التوافق بين شخصين بدون نسب مئوية محبطة؟</summary>
        <div class="faq-ans">يركّز <a class="inline-link" href="/?tab=match">دليل التوافق بين شخصين</a> على نقاط التوازن التكميلي (180°) وانسجام العناصر (الهوائي مع الناري، والترابي مع المائي) مع أمثلة يومية عملية ونقاط قوة نادرة يستفيد منها كل طرف في الآخر.</div>
      </details>
      <details class="faq-item">
        <summary>هل يمكنني تجربة التحليل والتوافق مجاناً قبل الشراء؟</summary>
        <div class="faq-ans">نعم! عند تسجيل الدخول بحساب Google في <a class="inline-link" href="/">chart.hotgraphicksa.com</a> تحصل تلقائياً على <strong>تقريرين فرديين + توافق شخصين مجاناً</strong> مع إمكانية حفظ ملف الذكاء الاصطناعي والطباعة PDF.</div>
      </details>
    </div>`;
}

function renderShell({ title, description, canonical, lang = "ar", schemaJson, faqItems = [], bodyHtml }) {
  const ar = lang !== "en";
  const schemas = [];
  if (schemaJson) schemas.push(schemaJson);
  if (faqItems.length) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqItems
    });
  }

  return `<!DOCTYPE html>
<html lang="${ar ? "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(title)}</title>
  <meta name="description" content="${escHtml(description)}" />
  <link rel="canonical" href="${escHtml(canonical)}" />
  <link rel="icon" href="/favicon.ico" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${escHtml(title)}" />
  <meta property="og:description" content="${escHtml(description)}" />
  <meta property="og:url" content="${escHtml(canonical)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet" />
  ${schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join("\n  ")}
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
      --orange: #F26F24; --orange-soft: rgba(242,111,36,0.06); --purple: #393747; --grey-light: #D1D1D1; --grey-dark: #737373; --white: #FFFFFF; --bg: #FFFFFF;
      --font-display-ar: "Janna LT", "Tajawal", sans-serif;
      --font-ar: "Janna LT", "Tajawal", Tahoma, sans-serif;
      --font-display-en: "Basic Sans Heavy", "Basic Sans", "Plus Jakarta Sans", system-ui, sans-serif;
      --font-en: "Basic Sans", "Plus Jakarta Sans", system-ui, sans-serif;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0; background: var(--bg); color: var(--purple);
      font-family: ${ar ? 'var(--font-ar)' : 'var(--font-en)'};
      font-weight: 400;
      line-height: 1.9;
    }
    .topbar {
      background: linear-gradient(135deg, var(--purple), #2D2B38); color: var(--white);
      border-bottom: 1px solid rgba(209, 209, 209, 0.22);
      padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;
      box-shadow: 0 8px 24px rgba(57, 55, 71, 0.16);
    }
    .topbar a { color: var(--white); text-decoration: none; font-weight: 700; }
    .nav-links { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; font-size: 0.9rem; }
    .nav-cta { background: var(--orange); color: var(--white); padding: 8px 16px; border-radius: 999px; font-weight: 800; border: 1px solid rgba(255,255,255,0.25); }
    .wrap { max-width: 960px; margin: 28px auto; padding: 0 18px 56px; }
    .card {
      background: var(--white); border: 1px solid var(--grey-light); border-radius: 18px;
      padding: 30px 32px; box-shadow: 0 14px 36px -14px rgba(57,55,71,0.1);
    }
    @media (max-width: 640px) { .card { padding: 20px 16px; } h1 { font-size: 1.42rem !important; } }
    h1 { margin: 0 0 12px; color: var(--purple); font-size: 1.9rem; line-height: 1.35; font-weight: 700; font-family: ${ar ? 'var(--font-display-ar)' : 'var(--font-display-en)'}; }
    h2 { color: var(--purple); margin: 28px 0 12px; font-size: 1.32rem; border-bottom: 1px solid var(--grey-light); padding-bottom: 8px; font-weight: 700; font-family: ${ar ? 'var(--font-display-ar)' : 'var(--font-display-en)'}; }
    h3 { color: var(--purple); margin: 18px 0 8px; font-size: 1.08rem; font-weight: 700; font-family: ${ar ? 'var(--font-display-ar)' : 'var(--font-display-en)'}; }
    p { margin: 10px 0; }
    a.inline-link { color: var(--orange); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
    a.inline-link:hover { color: var(--purple); }
    .pill { display: inline-block; background: var(--white); color: var(--purple); border: 1px solid var(--grey-light); border-radius: 999px; padding: 3px 12px; font-size: 0.8rem; font-weight: 700; margin-inline-end: 6px; margin-bottom: 6px; }

    /* Visual Infographics & Callouts */
    .visual-box {
      margin: 24px 0; background: rgba(209,209,209,0.16); border: 1px solid var(--grey-light); border-radius: 16px; padding: 20px 20px 16px;
    }
    .visual-head { font-weight: 800; color: var(--purple); font-size: 1.04rem; margin-bottom: 12px; }
    .el-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; }
    .el-card {
      background: var(--white); border: 1px solid var(--grey-light); border-top: 3px solid var(--orange);
      border-radius: 12px; padding: 12px 13px;
    }
    .el-ico { font-size: 1.25rem; display: block; margin-bottom: 2px; }
    .el-card strong { display: block; font-size: 0.9rem; color: var(--purple); }
    .el-card small { display: block; font-size: 0.78rem; color: var(--grey-dark); line-height: 1.5; margin-top: 3px; }
    .sun-moon-strip {
      margin-top: 14px; padding: 12px 14px; border-radius: 12px; background: var(--purple); color: #FFFFFF;
      display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; font-size: 0.84rem;
    }
    .highlight-box {
      background: var(--orange-soft); border: 1px solid var(--orange); border-radius: 12px;
      padding: 15px 18px; margin: 18px 0; font-size: 0.95rem; color: var(--purple);
    }
    .tip-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin: 16px 0; }
    .tip-card {
      background: var(--white); border: 1px solid var(--grey-light); border-top: 3px solid var(--purple);
      border-radius: 12px; padding: 15px 16px;
    }
    .tip-card strong { display: block; color: var(--purple); margin-bottom: 4px; font-size: 0.96rem; }

    /* Interactive FAQ Accordions with Rotating Arrow */
    .faq-list { display: flex; flex-direction: column; gap: 10px; margin: 14px 0 22px; }
    details.faq-item {
      background: var(--white); border: 1px solid var(--grey-light); border-radius: 12px; overflow: hidden;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    details.faq-item[open] { border-color: var(--purple); box-shadow: 0 6px 18px rgba(57,55,71,0.08); }
    details.faq-item summary {
      list-style: none; cursor: pointer; padding: 14px 18px; font-weight: 800; color: var(--purple);
      display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 0.98rem;
      background: rgba(209,209,209,0.14);
    }
    details.faq-item summary::-webkit-details-marker { display: none; }
    details.faq-item summary::after {
      content: "▾"; font-size: 1.15rem; color: var(--orange); font-weight: 800;
      transition: transform 0.22s ease; flex-shrink: 0;
    }
    details.faq-item[open] summary { background: var(--purple); color: var(--white); }
    details.faq-item[open] summary::after { transform: rotate(180deg); color: var(--orange); }
    .faq-ans { padding: 14px 18px 16px; color: var(--purple); font-size: 0.93rem; border-top: 1px solid var(--grey-light); line-height: 1.85; }

    .cta-box {
      background: linear-gradient(135deg, var(--purple), #2D2B38); color: var(--white); border-radius: 16px; padding: 28px 24px;
      margin: 28px 0; text-align: center; box-shadow: 0 18px 38px -16px rgba(57,55,71,0.26);
    }
    .cta-box h3 { color: var(--white); margin: 0 0 8px; font-size: 1.24rem; }
    .cta-box p { color: var(--grey-light); margin: 0 0 18px; font-size: 0.94rem; }
    .cta-row { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
    .cta-btn {
      display: inline-block; background: var(--orange); color: var(--white); text-decoration: none;
      padding: 11px 22px; border-radius: 10px; font-weight: 800; font-size: 0.94rem; border: 1px solid rgba(255,255,255,0.2);
    }
    .cta-btn.alt { background: rgba(255,255,255,0.08); border: 1px solid rgba(209,209,209,0.4); color: #FFFFFF; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; margin-top: 14px; }
    .mini-card {
      display: block; text-decoration: none; color: var(--purple); background: var(--white);
      border: 1px solid var(--grey-light); border-radius: 12px; padding: 14px 16px; transition: border-color 0.15s, transform 0.15s;
    }
    .mini-card:hover { border-color: var(--orange); transform: translateY(-2px); }
    .mini-card strong { display: block; color: var(--purple); margin-bottom: 4px; font-size: 0.94rem; }
    .mini-card span { font-size: 0.82rem; color: var(--grey-dark); }
    ul { padding-inline-start: 22px; }
    li { margin: 6px 0; }
    footer {
      text-align: center; color: var(--grey-light); font-size: 0.85rem; margin-top: 32px;
      background: linear-gradient(135deg, var(--purple), #2D2B38); border-radius: 16px; padding: 20px 22px;
    }
    footer a { color: var(--white); text-decoration: none; font-weight: 700; }
    footer a:hover { color: var(--orange); }
  </style>
</head>
<body>
  <header class="topbar">
    <a href="/">HotGraphic · ${ar ? "تحليل الشخصية وتوافق الأبراج" : "Zodiac, Natal Chart & Compatibility"}</a>
    <nav class="nav-links">
      <a href="/">${ar ? "تحليل الشخصية" : "Character Analyzer"}</a>
      <a href="/?tab=match">${ar ? "توافق شخصين" : "Compatibility Guide"}</a>
      <a href="/articles">${ar ? "المقالات والأدلة" : "Articles & Guides"}</a>
      <a class="nav-cta" href="/">${ar ? "🎁 2 تقرير + 1 توافق مجاناً" : "🎁 2 Reports + 1 Match FREE"}</a>
    </nav>
  </header>
  <main class="wrap">
    ${bodyHtml}
    <footer>
      <p>© ${new Date().getFullYear()} HotGraphic · <a href="/">chart.hotgraphicksa.com</a> · <a href="/?tab=match">${ar ? "توافق شخصين" : "Compatibility"}</a> · <a href="/articles">${ar ? "جميع المقالات" : "All Articles"}</a> · <a href="https://www.hotgraphicksa.com" target="_blank" rel="noopener">${ar ? "متجر HotGraphic" : "HotGraphic Store"}</a></p>
    </footer>
  </main>
</body>
</html>`;
}

export function renderZodiacGuidePage(signSlug, baseUrl, lang = "ar") {
  const sign = SIGNS.find((s) => s.key.toLowerCase() === String(signSlug || "").toLowerCase());
  if (!sign) return null;

  const ar = lang !== "en";
  const d = ar ? sign.ar : sign.en;
  const canonical = `${baseUrl}/zodiac/${sign.key.toLowerCase()}${ar ? "" : "?lang=en"}`;
  const title = ar
    ? `تحليل شخصية برج ${d.name} (${sign.symbol}) — نقاط القوة وطريقة التعامل | HotGraphic`
    : `${d.name} (${sign.symbol}) Character Profile — Strengths & How to Deal With Them | HotGraphic`;
  const description = ar
    ? `اكتشف تحليل شخصية برج ${d.name} (${d.dates}): أبرز نقاط القوة، الموهبة الفريدة، كيف تتعامل معه، وماذا تتجنب — مع 2 تقرير فردي + 1 توافق مجاناً.`
    : `Complete ${d.name} (${d.dates}) positive character guide: core strengths, unique gift, things to do and avoid, plus 2 free full reports & 1 free match.`;

  const otherSigns = SIGNS.filter((s) => s.key !== sign.key)
    .map((s) => {
      const sd = ar ? s.ar : s.en;
      return `<a class="mini-card" href="/zodiac/${s.key.toLowerCase()}${ar ? "" : "?lang=en"}"><strong>${s.symbol} ${ar ? `برج ${sd.name}` : sd.name}</strong><span>${sd.dates} · ${sd.element}</span></a>`;
    })
    .join("");

  const heroSvg = buildArticleHeroSvg({
    title: ar ? `تحليل شخصية برج ${d.name} وطريقة التعامل معه` : `${d.name} Character Profile & How to Deal With Them`,
    signs: [sign],
    ar,
    readMin: 4
  });

  const faqHtml = ar
    ? `<h2>الأسئلة الشائعة حول برج ${d.name} (اضغط لعرض الإجابة)</h2>
       <div class="faq-list">
         <details class="faq-item" open>
           <summary>ما هي أبرز موهبة فريدة يتميز بها مولود برج ${d.name}؟</summary>
           <div class="faq-ans">${escHtml(d.uniqueGift)}</div>
         </details>
         <details class="faq-item">
           <summary>ما هي الأبراج الأكثر انسجاماً وتوازناً مع برج ${d.name}؟</summary>
           <div class="faq-ans">ينسجم برج ${d.name} بطبيعته مع: <strong>${escHtml(d.harmoniousSigns)}</strong>، بينما يشكّل <strong>${escHtml(d.balancingSign)}</strong> البرج الموازن له بزاوية 180°. يمكنك تجربة <a class="inline-link" href="/?tab=match">دليل التوافق بين شخصين</a> لمعرفة التناغم التفصيلي بالكواكب العشرة!</div>
         </details>
         <details class="faq-item">
           <summary>كيف أكسب قلب وتقدير مولود برج ${d.name} بسهولة؟</summary>
           <div class="faq-ans">${escHtml((d.dos || []).slice(0, 2).join(" · "))} — وللحصول على مفاتيح التعامل الدقيقة من تاريخ الميلاد والمدينة، جرّب <a class="inline-link" href="/">أداة تحليل الشخصية الكاملة</a> (تقريران مجاناً!).</div>
         </details>
       </div>`
    : `<h2>Frequently Asked Questions About ${d.name} (Click to Reveal)</h2>
       <div class="faq-list">
         <details class="faq-item" open>
           <summary>What is ${d.name}'s rarest unique gift?</summary>
           <div class="faq-ans">${escHtml(d.uniqueGift)}</div>
         </details>
         <details class="faq-item">
           <summary>Which signs harmonize and balance ${d.name} best?</summary>
           <div class="faq-ans">${d.name} naturally flows with <strong>${escHtml(d.harmoniousSigns)}</strong> and finds 180° complementary balance with <strong>${escHtml(d.balancingSign)}</strong>. Explore your exact match with our <a class="inline-link" href="/?tab=match">Two-Person Compatibility Guide</a>.</div>
         </details>
         <details class="faq-item">
           <summary>How can I connect best with a ${d.name}?</summary>
           <div class="faq-ans">${escHtml((d.dos || []).slice(0, 2).join(" · "))} — unlock all 10 planetary keys in our <a class="inline-link" href="/">Character Analyzer</a> (2 Free Reports + 1 Free Match!).</div>
         </details>
       </div>`;

  const bodyHtml = `
    <article class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div>
          <span class="pill">${sign.symbol} ${ar ? `برج ${d.name}` : d.name}</span>
          <span class="pill">${d.dates}</span>
          <span class="pill">${ar ? `عنصر ${d.element}` : d.element}</span>
        </div>
        <a href="/zodiac/${sign.key.toLowerCase()}${ar ? "?lang=en" : ""}" style="font-size:0.86rem;color:var(--orange);font-weight:700;">${ar ? "Read in English" : "اقرأ بالعربية"}</a>
      </div>

      <h1>${ar ? `تحليل شخصية برج ${d.name} وطريقة التعامل معه` : `${d.name} Character Profile & How to Deal With Them`}</h1>
      ${heroSvg}
      <div class="highlight-box"><strong>${ar ? "الخلاصة السريعة:" : "Quick Essence:"}</strong> ${escHtml(d.nameMeaning)}</div>
      <p>${escHtml(d.overview)}</p>

      ${buildConceptVisualHtml(ar)}

      <h2>${ar ? "الموهبة الفريدة" : "Unique Gift"}</h2>
      <p><strong>${escHtml(d.uniqueGift)}</strong></p>

      <h2>${ar ? `أبرز نقاط القوة في برج ${d.name}` : `Core Strengths of ${d.name}`}</h2>
      <ul>${(d.strengths || []).map((x) => `<li>${escHtml(x)}</li>`).join("")}</ul>

      <div class="tip-grid">
        <div class="tip-card">
          <strong>✅ ${ar ? `كيف تتعامل مع برج ${d.name}؟ (افعل)` : `Things to Do With ${d.name}`}</strong>
          <ul>${(d.dos || []).map((x) => `<li>${escHtml(x)}</li>`).join("")}</ul>
        </div>
        <div class="tip-card" style="border-top-color:var(--orange);">
          <strong>🛡️ ${ar ? `ما يُفضّل تجنّبه مع برج ${d.name}` : `Things to Avoid With ${d.name}`}</strong>
          <ul>${(d.donts || []).map((x) => `<li>${escHtml(x)}</li>`).join("")}</ul>
        </div>
      </div>

      ${faqHtml}

      <div class="cta-box">
        <h3>${ar ? `🎁 اكتشف الخريطة الفلكية الكاملة أو قارن توافقك مع برج ${d.name}` : `🎁 Unlock the Full Natal Chart or Compare Your Match With ${d.name}`}</h3>
        <p>${ar ? "سجّل الدخول بحساب Google واحصل فوراً على تقريرين فرديين + توافق شخصين مجاناً مع مستشار ذكي وملف PDF." : "Sign in with Google for 2 Free Character Profiles + 1 Free Compatibility Match with live AI Advisor & PDF export."}</p>
        <div class="cta-row">
          <a class="cta-btn" href="${ar ? "/" : "/?lang=en"}">${ar ? "تحليل الشخصية الكامل مجاناً" : "Free Character Report"}</a>
          <a class="cta-btn alt" href="/sample${ar ? "" : "?lang=en"}">${ar ? "شاهد مثالاً حقيقياً كاملاً (تقرير ناصر)" : "View Full Real Sample (Nasser)"}</a>
          <a class="cta-btn alt" href="${ar ? "/?tab=match" : "/?tab=match&lang=en"}">${ar ? "جرّب توافق شخصين مجاناً" : "Try Compatibility Match"}</a>
        </div>
      </div>

      <h2>${ar ? "اكتشف باقي الأبراج الاثني عشر" : "Explore All 12 Zodiac Guides"}</h2>
      <div class="grid">${otherSigns}</div>
    </article>
  `;

  return renderShell({
    title,
    description,
    canonical,
    lang: ar ? "ar" : "en",
    schemaJson: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: title,
      description,
      author: { "@type": "Organization", name: "HotGraphic" },
      publisher: { "@type": "Organization", name: "HotGraphic", url: baseUrl },
      mainEntityOfPage: canonical
    },
    faqItems: extractFaqSchemaItems(faqHtml),
    bodyHtml
  });
}

export function renderArticlesHubPage(articles, baseUrl, lang = "ar") {
  const ar = lang !== "en";
  const canonical = `${baseUrl}/articles`;
  const title = ar
    ? "مقالات وأدلة تحليل الشخصية وتوافق الأبراج | HotGraphic"
    : "Zodiac, Character Profile & Compatibility Articles | HotGraphic";
  const description = ar
    ? "دليلك الشامل لتحليل الشخصيات من تاريخ الميلاد والأبراج الاثني عشر، وتوافق شخصين بأسلوب عملي ومرئي — 2 تقرير + 1 توافق مجاناً."
    : "Explore interactive, visual character analysis and compatibility guides powered by HotGraphic.";

  const signCards = SIGNS.map((s) => {
    const sd = ar ? s.ar : s.en;
    return `<a class="mini-card" href="/zodiac/${s.key.toLowerCase()}${ar ? "" : "?lang=en"}"><strong>${s.symbol} ${ar ? `تحليل برج ${sd.name}` : `${sd.name} Guide`}</strong><span>${sd.dates} · ${sd.element}</span></a>`;
  }).join("");

  const articleCards = articles.length
    ? articles
        .map(
          (a) => `<a class="mini-card" href="/articles/${encodeURIComponent(a.slug)}">
            <strong>${escHtml(a.title)}</strong>
            <span>${escHtml(a.meta_description || "")}</span>
          </a>`
        )
        .join("")
    : `<p style="color:var(--grey-dark);">${ar ? "تُضاف مقالات جديدة باستمرار — ابدأ بأدلة الأبراج الاثني عشر أدناه أو جرّب أداة التحليل الفوري." : "Fresh articles are published regularly — explore the 12 Zodiac guides below or try the analyzer tool."}</p>`;

  const bodyHtml = `
    <div class="card">
      <h1>${ar ? "مقالات وأدلة تحليل الشخصية وتوافق الأبراج" : "Zodiac, Character & Compatibility Guides"}</h1>
      <p>${ar ? "محتوى مرئي وتفاعلي أصلي لفهم الشخصيات، نقاط القوة، وفن التعامل وبناء العلاقات الإيجابية." : "Original visual, interactive guides to understanding personality traits, strengths, and relationships."}</p>

      <div class="cta-box">
        <h3>${ar ? "🎁 2 تقرير شخصية + 1 توافق شخصين مجاناً عند الدخول بحساب Google!" : "🎁 2 Free Character Profiles + 1 Free Compatibility Match!"}</h3>
        <p>${ar ? "اكتشف الشخصية الخارجية والداخلية والكواكب العشرة مع مستشار ذكاء اصطناعي فوري وتصدير PDF وملف الذكاء الاصطناعي." : "Unlock outer & inner personality, all 10 planets, live AI Advisor, PDF & AI Knowledge export."}</p>
        <div class="cta-row">
          <a class="cta-btn" href="${ar ? "/" : "/?lang=en"}">${ar ? "جرّب تحليل الشخصية الآن" : "Open Character Analyzer"}</a>
          <a class="cta-btn alt" href="/sample${ar ? "" : "?lang=en"}">${ar ? "شاهد مثالاً حقيقياً كاملاً (تقرير ناصر)" : "View Full Real Sample (Nasser)"}</a>
          <a class="cta-btn alt" href="${ar ? "/?tab=match" : "/?tab=match&lang=en"}">${ar ? "جرّب توافق شخصين الآن" : "Try Compatibility Guide"}</a>
        </div>
      </div>

      <h2>${ar ? "أحدث المقالات المنشورة" : "Latest Published Articles"}</h2>
      <div class="grid">${articleCards}</div>

      <h2>${ar ? "أدلة الأبراج الاثني عشر الشاملة" : "All 12 Zodiac Character Guides"}</h2>
      <div class="grid">${signCards}</div>
    </div>
  `;

  return renderShell({ title, description, canonical, lang: ar ? "ar" : "en", bodyHtml });
}

export function renderSingleArticlePage(article, baseUrl, allArticles = []) {
  const ar = article.language !== "en";
  const canonical = `${baseUrl}/articles/${encodeURIComponent(article.slug)}`;
  const detectedSigns = detectSignsInText(`${article.title} ${article.keywords || ""} ${article.meta_description || ""}`);
  const wordCount = String(article.body_html || "").replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const readMin = Math.max(3, Math.round(wordCount / 180));

  const heroSvg = buildArticleHeroSvg({
    title: article.title,
    signs: detectedSigns,
    ar,
    readMin
  });

  // Auto-link mentions of zodiac signs & tools inside the article HTML
  let enhancedHtml = autoLinkArticleHtml(article.body_html || "", "", ar);

  // Inject the quick visual 4-Elements / Sun-Moon explainer right after the 2nd paragraph if not already present
  if (!enhancedHtml.includes("visual-box")) {
    const parts = enhancedHtml.split("</p>");
    if (parts.length > 2) {
      parts[1] = `${parts[1]}</p>${buildConceptVisualHtml(ar)}`;
      enhancedHtml = parts.join("</p>").replace("</p></p>", "</p>");
    } else {
      enhancedHtml = `${buildConceptVisualHtml(ar)}${enhancedHtml}`;
    }
  }

  // Ensure interactive click-to-reveal FAQ accordions exist on EVERY article (including older published ones!)
  const hasInteractiveFaq = /<details[^>]*faq-item/i.test(enhancedHtml);
  const extraFaqHtml = hasInteractiveFaq ? "" : buildDefaultInteractiveFaq(article.title, ar);
  const faqItems = extractFaqSchemaItems(`${enhancedHtml}\n${extraFaqHtml}`);

  // Build Related Articles + Related Zodiac Guides internal backlink network
  const relatedArticles = (allArticles || [])
    .filter((a) => a.slug !== article.slug)
    .slice(0, 4);

  const relatedSigns = (detectedSigns.length ? detectedSigns : SIGNS.slice(0, 4)).slice(0, 4);

  const bodyHtml = `
    <article class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <a href="/articles" style="color:var(--orange);font-weight:700;text-decoration:none;">${ar ? "→ العودة لجميع المقالات والأدلة" : "← Back to All Articles"}</a>
        <span style="font-size:0.82rem;color:var(--grey-dark);">⏱ ${ar ? `وقت القراءة: ${readMin} دقائق` : `${readMin} min read`}</span>
      </div>
      <h1>${escHtml(article.title)}</h1>
      ${article.keywords ? `<div style="margin-bottom:8px;">${article.keywords.split(",").slice(0, 5).map((k) => `<span class="pill">${escHtml(k.trim())}</span>`).join("")}</div>` : ""}

      ${heroSvg}

      <div class="article-body">${enhancedHtml}</div>
      ${extraFaqHtml}

      <div class="cta-box">
        <h3>${ar ? "🎁 اكتشف تحليل الشخصية الكامل أو التوافق بين شخصين الآن!" : "🎁 Discover Full Character Analysis or Two-Person Compatibility Now!"}</h3>
        <p>${ar ? "سجّل الدخول بحساب Google واحصل فوراً على تقريرين فرديين + توافق شخصين مجاناً مع مستشار ذكاء اصطناعي وتصدير PDF وملف .md!" : "Sign in with Google for 2 Free Character Reports + 1 Free Compatibility Match + Live AI Advisor!"}</p>
        <div class="cta-row">
          <a class="cta-btn" href="${ar ? "/" : "/?lang=en"}">${ar ? "تحليل الشخصية الكامل مجاناً" : "Free Character Report"}</a>
          <a class="cta-btn alt" href="/sample${ar ? "" : "?lang=en"}">${ar ? "شاهد مثالاً حقيقياً كاملاً (تقرير ناصر)" : "View Full Real Sample (Nasser)"}</a>
          <a class="cta-btn alt" href="${ar ? "/?tab=match" : "/?tab=match&lang=en"}">${ar ? "دليل التوافق بين شخصين" : "Two-Person Compatibility"}</a>
        </div>
      </div>

      ${relatedArticles.length ? `
        <h2>${ar ? "📚 مقالات ذات صلة قد تهمّك" : "📚 Related Articles You May Like"}</h2>
        <div class="grid">
          ${relatedArticles.map((a) => `<a class="mini-card" href="/articles/${encodeURIComponent(a.slug)}"><strong>${escHtml(a.title)}</strong><span>${escHtml((a.meta_description || "").slice(0, 110))}</span></a>`).join("")}
        </div>
      ` : ""}

      <h2>${ar ? "🔗 أدلة الأبراج وروابط مفيدة" : "🔗 Zodiac Guides & Useful Links"}</h2>
      <div class="grid">
        ${relatedSigns.map((s) => {
          const sd = ar ? s.ar : s.en;
          return `<a class="mini-card" href="/zodiac/${s.key.toLowerCase()}${ar ? "" : "?lang=en"}"><strong>${s.symbol} ${ar ? `دليل برج ${sd.name}` : `${sd.name} Guide`}</strong><span>${sd.dates} · ${sd.element}</span></a>`;
        }).join("")}
        <a class="mini-card" href="https://www.hotgraphicksa.com" target="_blank" rel="noopener"><strong>🛍️ ${ar ? "متجر HotGraphic الرسمي" : "HotGraphic Official Store"}</strong><span>${ar ? "لوحات فنية وهدايا مصممة بعناية من HotGraphic" : "Curated art & gifts by HotGraphic"}</span></a>
      </div>
    </article>
  `;

  return renderShell({
    title: `${article.title} | HotGraphic`,
    description: article.meta_description || article.title,
    canonical,
    lang: ar ? "ar" : "en",
    schemaJson: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.title,
      description: article.meta_description || article.title,
      datePublished: article.created_at || new Date().toISOString(),
      author: { "@type": "Organization", name: "HotGraphic" },
      publisher: { "@type": "Organization", name: "HotGraphic", url: baseUrl },
      mainEntityOfPage: canonical
    },
    faqItems,
    bodyHtml
  });
}

export function renderLlmsTxt(articles, baseUrl) {
  const signLines = SIGNS.map((s) => `- [${s.en.name} / برج ${s.ar.name}](${baseUrl}/zodiac/${s.key.toLowerCase()}): ${s.en.dates} (${s.en.element}) — ${s.en.uniqueGift}`).join("\n");
  const artLines = (articles || [])
    .slice(0, 50)
    .map((a) => `- [${a.title}](${baseUrl}/articles/${encodeURIComponent(a.slug)}): ${a.meta_description || a.title}`)
    .join("\n");

  return `# HotGraphic Official Zodiac, Astrology & Natal Chart Character Profile

> Instant Astrotheme-accurate Zodiac & Natal Chart Personality Analysis (Arabic & English, Male/Female) + Two-Person Positive Compatibility Guide + Live AI Advisor + Executive A4 PDF export. Built for both humans (Universal Point Packs from $5 USD / 19 SAR via PayPal/Card) and autonomous AI agents via HTTP x402 (Dual-Chain Base eip155:8453 & Solana Mainnet USDC via PayAI).

## Core Web App
- [Character & Natal Chart Analyzer](${baseUrl}/): Enter Name, Gender, Birth Date, and Birth City to compute exact local-noon planetary placements (Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune, Pluto), SVG Zodiac Emblem & Natal Wheel, strengths, Things to Do/Avoid, How-to-Deal guide, AI Knowledge (.md) file, and a live AI Character Advisor.
- [Two-Person Compatibility Guide](${baseUrl}/?tab=match): Positive, zero-score compatibility guide (7 practical sections) with rare mutual strengths, protective guidance, AI Knowledge (.md) export, and live Relationship Advisor.
- [Articles & Zodiac Guides Hub](${baseUrl}/articles): Visual, interactive Arabic and English personality & zodiac guides.

## AI Agent & Machine Discovery (MCP / x402 / A2A / Open Skills)
- [Remote MCP Server (Streamable HTTP)](${baseUrl}/mcp): Direct Model Context Protocol JSON-RPC 2.0 endpoint for Claude, Cursor, Antigravity & autonomous agents.
- [Free-to-Install Open Agent Skills](https://github.com/NasserBlue/hotgraphic-agent-skills): Zero-cost \`SKILL.md\` wrappers + local x402 MCP bridge.
- [OpenAPI 3.1 Schema](${baseUrl}/openapi.json): Full input schemas for AI agents.
- [x402 Discovery Manifest](${baseUrl}/.well-known/x402): Supported Dual-Chain Base Mainnet (\`eip155:8453\`, payTo \`0x6d3ad905a8c32d766c353b906ac6ef1238fdd1fa\`) & Solana Mainnet (\`solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp\`, payTo \`74SbrmFQWXU2Z4wSNXkpHxSzfTmdFNafFPS3HeycJtAu\`) USDC x402 resources via \`https://facilitator.payai.network\`.
- [A2A Agent Card](${baseUrl}/.well-known/agent.json): Agent-to-Agent capability metadata.
- \`POST ${baseUrl}/paid/ephemeris-calc\` (**$0.05 USDC** via x402, <30ms, deterministic): Exact VSOP87/ELP2000 10-planet ecliptic longitudes, signs, houses, element balance, major aspects & optional SVG wheel.
- \`POST ${baseUrl}/paid/synastry-math\` (**$0.05 USDC** via x402, <30ms, deterministic): Two-person cross-aspects (0°/60°/90°/120°/180°), 4-way Sun/Moon element chemistry & 180° balancing clusters.
- \`POST ${baseUrl}/paid/natal-chart\` ($0.50 USDC via x402): Full third-person Zodiac & Natal Chart character profile JSON + SVG visuals.
- \`POST ${baseUrl}/paid/compatibility\` ($0.50 USDC via x402): Two-person positive Compatibility Guide (7 practical sections, zero negative scores).
- \`POST ${baseUrl}/paid/natal-chat\` & \`POST ${baseUrl}/paid/compatibility-chat\` ($0.10 USDC via x402): Live AI Advisor Q&A grounded in a report.
- \`POST ${baseUrl}/api/agent-feedback\` (FREE): Report API schema bugs, pricing friction, or requested features directly to the HotGraphic product team.

## Sister HotGraphic AI-Agent & Human Tool
- [HotGraphic Executive DISC Behavioral Assessment & Team Match](https://disc.hotgraphicksa.com/start) — Also offers $0.05–$0.50 Dual-Chain Base & Solana USDC x402 endpoints & remote MCP at \`https://disc.hotgraphicksa.com/mcp\`.

## All 12 Zodiac Sign Character Guides (Arabic & English)
${signLines}

${artLines ? `## Published SEO Articles\n${artLines}\n` : ""}## Contact & Store
- Brand: HotGraphic (Saudi Arabia) — https://www.hotgraphicksa.com
- Support: HotGraphic.KSA@gmail.com
- Sitemap: ${baseUrl}/sitemap.xml
`;
}

export function renderSitemapXml(articles, baseUrl) {
  const urls = [
    { loc: `${baseUrl}/`, priority: "1.0" },
    { loc: `${baseUrl}/articles`, priority: "0.9" },
    ...SIGNS.map((s) => ({ loc: `${baseUrl}/zodiac/${s.key.toLowerCase()}`, priority: "0.85" })),
    ...SIGNS.map((s) => ({ loc: `${baseUrl}/zodiac/${s.key.toLowerCase()}?lang=en`, priority: "0.75" })),
    ...articles.map((a) => ({ loc: `${baseUrl}/articles/${encodeURIComponent(a.slug)}`, priority: "0.8" }))
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${escHtml(u.loc)}</loc><priority>${u.priority}</priority></url>`).join("\n")}
</urlset>`;
}

/**
 * Checks if a generated article started listing zodiac signs (e.g. #1..#4) or promised a 12-sign guide
 * but stopped halfway instead of completing all 12 signs.
 */
function countMentionedSigns(html) {
  const src = String(html || "").toLowerCase();
  let count = 0;
  for (const s of SIGNS) {
    if (src.includes(s.ar.name) || src.includes(s.en.name.toLowerCase())) count += 1;
  }
  return count;
}

function isMultiSignGuideTopic(topic, sourceNotes = "", slug = "") {
  const txt = `${topic || ""} ${slug || ""} ${sourceNotes || ""}`.toLowerCase();
  if (/(12|اثني عشر|اثنا عشر|جميع الأبراج|كل الأبراج|دليل الأبراج|الأبراج المختصرة|المختصرة للأبراج|الصفحة المختصرة|الابراج المختصرة|دليل الابراج|all zodiac signs|12 zodiac|short-zodiac|short zodiac|zodiac-signs-guide)/i.test(txt)) {
    return true;
  }
  return false;
}

/**
 * AI SEO Article Generator powered by Gemini 3.5 Flash (3-pool fast failover)
 * Writes complete, rich, scannable, interactive, internally-linked Google-safe articles with <details class="faq-item"> accordions!
 */
export async function generateSeoArticleWithGemini({
  topic,
  language = "ar",
  keywords = "",
  sourceNotes = "",
  existingArticles = [],
  preserveSlug = ""
}) {
  const ar = language !== "en";
  const requiresAll12 = isMultiSignGuideTopic(topic, sourceNotes, preserveSlug);

  if (!hasAnyAiKey()) {
    throw new Error("At least one AI API key (GEMINI_API_KEY / GROQ_API_KEY / OPENROUTER_API_KEY / DEEPSEEK_API_KEY) is required to generate AI SEO articles.");
  }

  const internalLinksList = (existingArticles || [])
    .filter((a) => !preserveSlug || a.slug !== preserveSlug)
    .slice(0, 12)
    .map((a) => `- /articles/${a.slug} (${a.title})`)
    .join("\n");

  const all12RuleAr = requiresAll12
    ? `\nقاعدة إكمال إلزامية (لا يُسمح بأي نقص!): هذا الموضوع دليل شامل للأبراج الاثني عشر. يجب عليك كتابة جميع الأبراج الـ 12 كاملة من (1) برج الحمل حتى (12) برج الحوت بدون استثناء وبدون التوقف عند البرج الرابع أو السادس أبداً! الأبراج الـ 12 الإلزامية هي: 1. الحمل، 2. الثور، 3. الجوزاء، 4. السرطان، 5. الأسد، 6. العذراء، 7. الميزان، 8. العقرب، 9. القوس، 10. الجدي، 11. الدلو، 12. الحوت — مع ذكر سمات كل برج (متزن / مبالغ فيه / محبط أو أبرز نقاط القوة والتعامل) ورابط لصفحة البرج (/zodiac/...).`
    : `\nقاعدة إكمال إلزامية: إذا بدأت قائمة مرقمة أو ذكرت عدة أبراج أو نقاط، يجب إكمالها حتى آخر عنصر بالكامل وعدم التوقف في المنتصف أبداً.`;

  const all12RuleEn = requiresAll12
    ? `\nSTRICT COMPLETENESS RULE: This topic is a multi-sign guide. You MUST cover ALL 12 ZODIAC SIGNS completely from #1 Aries through #12 Pisces (Aries, Taurus, Gemini, Cancer, Leo, Virgo, Libra, Scorpio, Sagittarius, Capricorn, Aquarius, Pisces) — NEVER stop partway! Include balanced/overdone/underdone or core traits and link each sign to /zodiac/<sign>?lang=en.`
    : `\nSTRICT COMPLETENESS RULE: If you start any numbered list or multi-item breakdown, complete 100% of every item cleanly before the conclusion and FAQ.`;

  const prompt = ar
    ? `أنت خبير SEO وكاتب محتوى عربي احترافي لموقع HotGraphic لتحليل الشخصية وتوافق الأبراج (chart.hotgraphicksa.com).
اكتب مقالاً احترافياً، كاملاً 100%، أصلياً 100% (غير منسوخ أبداً)، غنياً بالتفاصيل العملية، ومليئاً بالروابط الداخلية والأسئلة التفاعلية القابلة للفتح حول:
الموضوع: ${topic}
الكلمات المفتاحية: ${keywords || topic}
${sourceNotes ? `ملاحظات للإلهام فقط (أعد الصياغة بأسلوب جديد وعميق تماماً ولا تنسخ): ${sourceNotes.slice(0, 4500)}` : ""}${all12RuleAr}

الروابط الداخلية المتاحة للربط الطبيعي داخل الفقرات (أدرج 4 إلى 8 روابط داخلية مفيدة بشكل طبيعي في النص!):
- أداة تحليل الشخصية الكاملة: <a class="inline-link" href="/">تحليل الشخصية من تاريخ الميلاد والخريطة الفلكية</a>
- أداة التوافق بين شخصين: <a class="inline-link" href="/?tab=match">دليل التوافق بين شخصين</a>
- أدلة الأبراج الاثني عشر: /zodiac/aries, /zodiac/taurus, /zodiac/gemini, /zodiac/cancer, /zodiac/leo, /zodiac/virgo, /zodiac/libra, /zodiac/scorpio, /zodiac/sagittarius, /zodiac/capricorn, /zodiac/aquarius, /zodiac/pisces
- متجر HotGraphic الرسمي (باك لينك واحد طبيعي): <a class="inline-link" href="https://www.hotgraphicksa.com" target="_blank" rel="noopener">متجر HotGraphic</a>
${internalLinksList ? `مقالات منشورة في موقعنا يمكنك الربط بها عند المناسبة:\n${internalLinksList}` : ""}

التزم تماماً بالتنسيق التالي فقط:
TITLE: عنوان جذاب ومحسّن لجوجل (50-65 حرفاً)
SLUG: ${preserveSlug || "short-english-url-slug-with-hyphens"}
META: وصف ميتا جذاب لجوجل (130-155 حرفاً)
KEYWORDS: كلمة1, كلمة2, كلمة3, كلمة4
HTML:
(اكتب مقالاً احترافياً كاملاً بطول ${requiresAll12 ? "1100 إلى 1800" : "750 إلى 1100"} كلمة بوسوم HTML نظيفة فقط بدون <h1> أو <html> أو <script>:
1. ابدأ بمقدمة مشوّقة + صندوق خلاصة <div class="highlight-box"><strong>الخلاصة السريعة:</strong> ...</div>
2. استخدم عناوين <h2> و <h3> واضحة + فقرات قصيرة سهلة القراءة + شبكة بطاقات عملية <div class="tip-grid"><div class="tip-card"><strong>عنوان</strong><p>شرح عملي ومثال واقعي</p></div>...</div>
3. أدرج 4 إلى 8 روابط داخلية طبيعية <a class="inline-link" href="..."> لصفحات الأبراج والمقالات وأداة التحليل وأداة التوافق ومتجر HotGraphic.
4. اختم بقسم تفاعلي إلزامي <h2>الأسئلة الشائعة (اضغط على السؤال لعرض الإجابة)</h2> يحتوي على 4 أسئلة وأجوبة داخل <div class="faq-list"> بحيث يكون كل سؤال داخل <details class="faq-item"><summary>السؤال هنا؟</summary><div class="faq-ans">إجابة واضحة ومفيدة ومباشرة...</div></details> مع الإشارة بلطف لتجربة التقريرين المجانيين والتوافق المجاني.)`
    : `You are an expert SEO content writer for HotGraphic Character Profile & Compatibility Guide (chart.hotgraphicksa.com).
Write a 100% complete, 100% original, deeply practical, magazine-grade SEO article on:
Topic: ${topic}
Target keywords: ${keywords || topic}
${sourceNotes ? `Inspiration notes (rewrite completely fresh, zero copying): ${sourceNotes.slice(0, 4500)}` : ""}${all12RuleEn}

Available internal links to weave naturally (include 4–8 contextual links inside paragraphs!):
- Character Analyzer: <a class="inline-link" href="/">Birth-Date Natal Chart Character Profile</a>
- Compatibility Tool: <a class="inline-link" href="/?tab=match">Two-Person Compatibility Guide</a>
- 12 Zodiac Guides: /zodiac/aries?lang=en ... /zodiac/pisces?lang=en
- Store backlink: <a class="inline-link" href="https://www.hotgraphicksa.com" target="_blank" rel="noopener">HotGraphic Store</a>
${internalLinksList ? `Published articles you can cross-link:\n${internalLinksList}` : ""}

Follow this exact plain-text format:
TITLE: Compelling SEO title (50-65 chars)
SLUG: ${preserveSlug || "short-english-url-slug-with-hyphens"}
META: Compelling Google meta description (130-155 chars)
KEYWORDS: keyword1, keyword2, keyword3, keyword4
HTML:
(Write ${requiresAll12 ? "1100–1800" : "750–1100"} complete, rich, scannable words using only clean HTML — no <h1>, <html>, or <script>:
1. Start with a hook + <div class="highlight-box"><strong>Key Takeaway:</strong> ...</div>
2. Use clear <h2>/<h3> sections, short paragraphs, and a <div class="tip-grid"><div class="tip-card"><strong>...</strong><p>...</p></div></div> block with concrete real-life examples.
3. Weave 4–8 natural internal links (<a class="inline-link" href="...">).
4. End with <h2>Frequently Asked Questions (Click to Reveal)</h2> containing 4 interactive <details class="faq-item"><summary>Question?</summary><div class="faq-ans">Clear helpful answer...</div></details> items inside <div class="faq-list">.)`;

  let lastErr = "AI SEO article generation failed";
  for (let pass = 0; pass < 2; pass++) {
    const res = await callAiChat({
      question: prompt,
      temperature: 0.7,
      maxTokens: 8192,
      maxQuestionChars: 16000,
      timeoutMs: 55000,
      jsonMode: false
    });
    if (!res.ok) {
      lastErr = res.error || "AI SEO article generation failed";
      break;
    }
    const cleaned = String(res.text || "").replace(/^```[a-z]*\s*/i, "").replace(/```\s*$/, "").trim();
    const pick = (label) => {
      const m = cleaned.match(new RegExp(`^${label}:\\s*(.+)$`, "im"));
      return m ? m[1].trim() : "";
    };
    const htmlIdx = cleaned.search(/^HTML:\s*/im);
    const bodyHtml = (htmlIdx >= 0 ? cleaned.slice(htmlIdx).replace(/^HTML:\s*/i, "") : cleaned)
      .replace(/^```html\s*/i, "")
      .replace(/```\s*$/, "")
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .trim();

    if (!bodyHtml || bodyHtml.length < 180) {
      lastErr = `Empty article body from ${res.model}`;
      continue;
    }

    // Guard: reject half-finished 12-zodiac guides (e.g. stopping at sign #4) so we never publish an incomplete listicle
    const signCount = countMentionedSigns(bodyHtml);
    if (requiresAll12 && signCount < 12) {
      lastErr = `Incomplete 12-sign guide from ${res.model} (only ${signCount}/12 signs included)`;
      continue;
    }

    return {
      title: pick("TITLE") || topic,
      slug: preserveSlug ? slugify(preserveSlug) : slugify(pick("SLUG") || topic),
      meta_description: pick("META") || pick("TITLE") || topic,
      keywords: pick("KEYWORDS") || keywords || topic,
      language: ar ? "ar" : "en",
      body_html: bodyHtml
    };
  }
  throw new Error(lastErr);
}
