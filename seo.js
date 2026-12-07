/**
 * HotGraphic SEO Content & AI Article Engine
 * - 12 built-in bilingual Zodiac Character Guide pages (/zodiac/:sign) grounded in HotGraphic natal-data.js
 * - Dynamic Articles Hub (/articles & /articles/:slug) backed by Supabase (with local fallback)
 * - Live Gemini AI Article Generator for /admin (creates 100% original, Google-safe Arabic/English articles)
 * - Dynamic /sitemap.xml & /robots.txt
 */

import { SIGNS } from "./natal-data.js";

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

function renderShell({ title, description, canonical, lang = "ar", schemaJson, bodyHtml }) {
  const ar = lang !== "en";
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
  ${schemaJson ? `<script type="application/ld+json">${JSON.stringify(schemaJson)}</script>` : ""}
  <style>
    :root { --orange: #F24F26; --purple: #393747; --grey-light: #D1D1D1; --grey-dark: #737373; --white: #FFFFFF; --bg: #f6f6f7; }
    * { box-sizing: border-box; }
    body {
      margin: 0; background: var(--bg); color: var(--purple);
      font-family: ${ar ? '"Jannah LT", "Segoe UI", Tahoma, sans-serif' : '"Basic Sans Heavy", "Segoe UI", Tahoma, sans-serif'};
      line-height: 1.85;
    }
    .topbar {
      background: var(--purple); color: var(--white); border-bottom: 4px solid var(--orange);
      padding: 16px 22px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;
    }
    .topbar a { color: var(--white); text-decoration: none; font-weight: 700; }
    .nav-links { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; font-size: 0.92rem; }
    .nav-cta { background: var(--orange); color: var(--white); padding: 8px 16px; border-radius: 999px; font-weight: 700; }
    .wrap { max-width: 920px; margin: 28px auto; padding: 0 18px 50px; }
    .card {
      background: var(--white); border: 1px solid var(--grey-light); border-radius: 16px;
      padding: 28px 30px; box-shadow: 0 6px 24px rgba(57,55,71,0.06);
    }
    h1 { margin: 0 0 12px; color: var(--purple); font-size: 1.75rem; line-height: 1.35; }
    h2 { color: var(--purple); margin: 24px 0 10px; font-size: 1.25rem; border-bottom: 2px solid #f0f0f2; padding-bottom: 6px; }
    h3 { color: var(--orange); margin: 18px 0 8px; font-size: 1.08rem; }
    .pill { display: inline-block; background: #fff3ef; color: var(--orange); border: 1px solid var(--orange); border-radius: 999px; padding: 3px 12px; font-size: 0.82rem; font-weight: 700; margin-inline-end: 6px; margin-bottom: 6px; }
    .cta-box {
      background: var(--purple); color: var(--white); border-radius: 14px; padding: 24px;
      margin: 26px 0; text-align: center; border-bottom: 4px solid var(--orange);
    }
    .cta-box h3 { color: var(--white); margin: 0 0 8px; font-size: 1.22rem; }
    .cta-box p { color: #e2e2e6; margin: 0 0 16px; font-size: 0.95rem; }
    .cta-btn {
      display: inline-block; background: var(--orange); color: var(--white); text-decoration: none;
      padding: 12px 24px; border-radius: 10px; font-weight: 700; font-size: 1rem;
    }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; margin-top: 16px; }
    .mini-card {
      display: block; text-decoration: none; color: var(--purple); background: var(--bg);
      border: 1px solid var(--grey-light); border-radius: 12px; padding: 14px 16px; transition: border-color 0.15s;
    }
    .mini-card:hover { border-color: var(--orange); }
    .mini-card strong { display: block; color: var(--purple); margin-bottom: 4px; }
    .mini-card span { font-size: 0.84rem; color: var(--grey-dark); }
    ul { padding-inline-start: 22px; }
    li { margin: 6px 0; }
    footer { text-align: center; color: var(--grey-dark); font-size: 0.85rem; margin-top: 32px; }
    footer a { color: var(--purple); }
  </style>
</head>
<body>
  <header class="topbar">
    <a href="/">HotGraphic · ${ar ? "تحليل الشخصية والأبراج" : "Zodiac & Character Profile"}</a>
    <nav class="nav-links">
      <a href="/">${ar ? "أداة التحليل" : "Analyzer Tool"}</a>
      <a href="/articles">${ar ? "المقالات والأدلة" : "Articles & Guides"}</a>
      <a class="nav-cta" href="/">${ar ? "🎁 تقريرك الأول مجاناً" : "🎁 1st Report FREE"}</a>
    </nav>
  </header>
  <main class="wrap">
    ${bodyHtml}
    <footer>
      <p>© ${new Date().getFullYear()} HotGraphic · <a href="/">chart.hotgraphicksa.com</a> · <a href="/articles">${ar ? "جميع المقالات" : "All Articles"}</a> · <a href="https://www.hotgraphicksa.com" target="_blank" rel="noopener">HotGraphic Store</a></p>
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
    ? `اكتشف تحليل شخصية برج ${d.name} (${d.dates}): أبرز نقاط القوة، الموهبة الفريدة، كيف تتعامل معه، وماذا تتجنب — بالإضافة إلى تقرير خريطة فلكية مجاني لأول مرة.`
    : `Complete ${d.name} (${d.dates}) positive character guide: core strengths, unique gift, things to do and avoid, plus a free full natal chart character report.`;

  const otherSigns = SIGNS.filter((s) => s.key !== sign.key)
    .map((s) => {
      const sd = ar ? s.ar : s.en;
      return `<a class="mini-card" href="/zodiac/${s.key.toLowerCase()}${ar ? "" : "?lang=en"}"><strong>${s.symbol} ${ar ? `برج ${sd.name}` : sd.name}</strong><span>${sd.dates} · ${sd.element}</span></a>`;
    })
    .join("");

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
      <p>${escHtml(d.nameMeaning)}</p>
      <p>${escHtml(d.overview)}</p>

      <div class="cta-box">
        <h3>${ar ? `🎁 هل تريد تحليل شخصية كامل ومخصص لمولود برج ${d.name}؟` : `🎁 Want a Full Personalized Natal Chart Report for a ${d.name}?`}</h3>
        <p>${ar ? "برج الشمس هو جزء واحد فقط! أدخل تاريخ الميلاد والمدينة لتكتشف القمر والكواكب العشرة ودليل التعامل المفصّل + مستشار ذكاء اصطناعي — تقريرك الأول مجاناً عند الدخول بحساب Google." : "The Sun sign is only the beginning! Enter exact birth date & city to unlock Moon, all 10 planets, tailored Do's & Don'ts + Live AI Advisor — your 1st full report is FREE with Google Sign-In."}</p>
        <a class="cta-btn" href="/">${ar ? "أنشئ تقريرك الأول مجاناً الآن" : "Generate Your 1st Report FREE Now"}</a>
      </div>

      <h2>${ar ? "الموهبة الفريدة" : "Unique Gift"}</h2>
      <p><strong>${escHtml(d.uniqueGift)}</strong></p>

      <h2>${ar ? `أبرز نقاط القوة في برج ${d.name}` : `Core Strengths of ${d.name}`}</h2>
      <ul>${(d.strengths || []).map((x) => `<li>${escHtml(x)}</li>`).join("")}</ul>

      <h2>${ar ? `كيف تتعامل مع مولود برج ${d.name}؟ (افعل)` : `Things to Do With ${d.name}`}</h2>
      <ul>${(d.dos || []).map((x) => `<li>${escHtml(x)}</li>`).join("")}</ul>

      <h2>${ar ? `أمور يُفضّل تجنبها مع برج ${d.name}` : `Things to Avoid With ${d.name}`}</h2>
      <ul>${(d.donts || []).map((x) => `<li>${escHtml(x)}</li>`).join("")}</ul>

      <h2>${ar ? "التوازن الطاقي والأبراج المتوافقة" : "Energy Balance & Harmonious Signs"}</h2>
      <p><strong>${ar ? "السمات المتوازنة:" : "Balanced Traits:"}</strong> ${escHtml(d.balanced)}</p>
      <p><strong>${ar ? "الأبراج الأكثر انسجاماً:" : "Harmonious Signs:"}</strong> ${escHtml(d.harmoniousSigns)} · <strong>${ar ? "البرج الموازن:" : "Balancing Sign:"}</strong> ${escHtml(d.balancingSign)}</p>

      <div class="cta-box">
        <h3>${ar ? "احصل على الخريطة الفلكية الكاملة خلال ثوانٍ" : "Unlock the Complete Character & Natal Chart Profile in Seconds"}</h3>
        <p>${ar ? "تقرير رسمي احترافي جاهز للطباعة PDF مع مستشار ذكي يجيب عن أسئلتك حول التعامل والعمل والعلاقات." : "Official printable PDF character report + live AI Character Advisor for communication, career & relationships."}</p>
        <a class="cta-btn" href="/">${ar ? "ابدأ التحليل مجاناً" : "Start Free Report Now"}</a>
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
    bodyHtml
  });
}

export function renderArticlesHubPage(articles, baseUrl, lang = "ar") {
  const ar = lang !== "en";
  const canonical = `${baseUrl}/articles`;
  const title = ar
    ? "مقالات وأدلة تحليل الشخصية والأبراج | HotGraphic"
    : "Zodiac & Character Profile Articles & Guides | HotGraphic";
  const description = ar
    ? "دليلك الشامل لتحليل الشخصيات من تاريخ الميلاد والأبراج الاثني عشر، وكيفية التعامل مع كل شخصية بأسلوب إيجابي وعملي."
    : "Explore positive, practical character analysis articles and all 12 Zodiac guides powered by HotGraphic.";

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
      <h1>${ar ? "مقالات وأدلة تحليل الشخصية والأبراج" : "Zodiac & Character Analysis Guides"}</h1>
      <p>${ar ? "محتوى أصلي ومخصص لفهم الشخصيات، نقاط القوة، وفن التعامل الإيجابي مع من حولك." : "Original, practical guides to understanding personality traits, strengths, and positive communication."}</p>

      <div class="cta-box">
        <h3>${ar ? "🎁 حلّل شخصية أي شخص من تاريخ ميلاده الآن (أول تقرير مجاناً!)" : "🎁 Analyze Anyone's Character From Their Birth Date (1st Report FREE!)"}</h3>
        <p>${ar ? "سجّل الدخول بحساب Google واحصل على تقرير شخصية كامل + مستشار ذكاء اصطناعي مجاناً لتجربتك الأولى." : "Sign in with Google for 1 free full report + live AI Character Advisor."}</p>
        <a class="cta-btn" href="/">${ar ? "جرّب أداة تحليل الشخصية الآن" : "Open Character Analyzer"}</a>
      </div>

      <h2>${ar ? "أحدث المقالات المنشورة" : "Latest Articles"}</h2>
      <div class="grid">${articleCards}</div>

      <h2>${ar ? "أدلة الأبراج الاثني عشر الشاملة" : "All 12 Zodiac Character Guides"}</h2>
      <div class="grid">${signCards}</div>
    </div>
  `;

  return renderShell({ title, description, canonical, lang: ar ? "ar" : "en", bodyHtml });
}

export function renderSingleArticlePage(article, baseUrl) {
  const ar = article.language !== "en";
  const canonical = `${baseUrl}/articles/${encodeURIComponent(article.slug)}`;
  const bodyHtml = `
    <article class="card">
      <div style="margin-bottom:10px;">
        <a href="/articles" style="color:var(--orange);font-weight:700;text-decoration:none;">${ar ? "→ العودة لجميع المقالات" : "← Back to All Articles"}</a>
      </div>
      <h1>${escHtml(article.title)}</h1>
      ${article.keywords ? `<div style="margin-bottom:14px;">${article.keywords.split(",").slice(0, 5).map((k) => `<span class="pill">${escHtml(k.trim())}</span>`).join("")}</div>` : ""}
      <div>${article.body_html}</div>
      <div class="cta-box">
        <h3>${ar ? "🎁 اكتشف تحليل الشخصية الكامل من تاريخ الميلاد الآن" : "🎁 Discover the Full Birth-Date Character Profile Now"}</h3>
        <p>${ar ? "جرّب أداة HotGraphic لتحليل الشخصية والخريطة الفلكية + المستشار الذكي — أول تقرير مجاناً عند الدخول بحساب Google!" : "Try the HotGraphic Natal Chart Character Profile + Live AI Advisor — your 1st report is FREE with Google Sign-In!"}</p>
        <a class="cta-btn" href="/">${ar ? "احصل على تقريرك الأول مجاناً" : "Get Your 1st Report FREE"}</a>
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
      mainEntityOfPage: canonical
    },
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

> Instant Astrotheme-accurate Zodiac & Natal Chart Personality Analysis (Arabic & English, Male & Female) + Live AI Character Advisor. Built for both humans (1st report FREE with Google Sign-In, then $1.35 USD via PayPal/Card) and autonomous AI agents via HTTP x402 (USDC).

## Core Web App
- [Character & Natal Chart Analyzer](${baseUrl}/): Enter Name, Gender, Birth Date, and Birth City to compute exact local-noon planetary placements (Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune, Pluto), SVG Zodiac Emblem & Natal Wheel, strengths, Things to Do/Avoid, How-to-Deal guide, and a live AI Character Advisor.
- [Articles & Zodiac Guides Hub](${baseUrl}/articles): Original Arabic and English personality & zodiac guides.

## AI Agent & Machine Discovery (x402 / A2A / OpenAPI)
- [OpenAPI 3.1 Schema](${baseUrl}/openapi.json): Full input schemas for AI agents.
- [x402 Discovery Manifest](${baseUrl}/.well-known/x402): Supported x402 paid resources.
- [A2A Agent Card](${baseUrl}/.well-known/agent.json): Agent-to-Agent capability metadata.
- \`POST ${baseUrl}/paid/natal-chart\` ($0.50 USDC via x402): Generate full structured Zodiac & Natal Chart character profile JSON + SVG visuals.
- \`POST ${baseUrl}/paid/natal-chat\` ($0.10 USDC via x402): Ask follow-up relationship, career, or communication questions grounded in a profile.
- \`POST ${baseUrl}/paid/compatibility\` ($0.50 USDC via x402): Two-person positive Zodiac & Natal Chart Compatibility Guide (180° balancing catches, Air/Fire/Earth/Water dynamics, 90° different-interests guidance, 5+5 core insights, and 4–6 mutual-gain opportunities — zero negative scores).
- \`POST ${baseUrl}/paid/compatibility-chat\` ($0.10 USDC via x402): Ask follow-up questions to the live AI Relationship Advisor grounded in both charts.

## All 12 Zodiac Sign Character Guides (Arabic & English)
${signLines}

${artLines ? `## Published SEO Articles\n${artLines}\n` : ""}## Contact & Store
- Brand: HotGraphic (Saudi Arabia) — https://www.hotgraphicksa.com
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
 * AI SEO Article Generator powered by Gemini (writes 100% original, Google-safe articles)
 */
export async function generateSeoArticleWithGemini({ topic, language = "ar", keywords = "", sourceNotes = "" }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const models = [
    process.env.SEO_GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3.6-flash",
    "gemini-3.7-flash",
    "gemini-3.8-flash",
    process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash"
  ].filter((v, i, a) => v && a.indexOf(v) === i);
  const ar = language !== "en";

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is required to generate AI SEO articles.");
  }

  const prompt = ar
    ? `أنت خبير SEO وكاتب محتوى عربي محترف لموقع تحليل الشخصية والأبراج HotGraphic (chart.hotgraphicksa.com).
اكتب مقالاً أصلياً 100% (غير منسوخ أبداً لتجنب عقوبة المحتوى المكرر في جوجل)، بأسلوب إيجابي وعملي ومحترم حول الموضوع التالي:
الموضوع: ${topic}
الكلمات المفتاحية: ${keywords || topic}
${sourceNotes ? `ملاحظات للإلهام فقط (أعد الصياغة بأسلوب جديد تماماً ولا تنسخ): ${sourceNotes.slice(0, 1200)}` : ""}

التزم تماماً بالتنسيق التالي فقط:
TITLE: عنوان جذاب ومحسّن لجوجل (50-65 حرفاً)
SLUG: short-english-url-slug-with-hyphens
META: وصف ميتا جذاب لجوجل (130-155 حرفاً)
KEYWORDS: كلمة1, كلمة2, كلمة3, كلمة4
HTML:
(اكتب هنا مقالاً بطول 450 إلى 650 كلمة بوسوم HTML نظيفة فقط: <h2> و <h3> و <p> و <ul><li> بدون <h1> أو <html> أو <script>، يشمل نقاط القوة ونصائح عملية للتعامل، ويختم بقسم <h2>الأسئلة الشائعة</h2> فيه 3 أسئلة وأجوبة مباشرة ومختصرة لمحركات البحث والذكاء الاصطناعي مع دعوة لطيفة لتجربة التقرير المجاني الأول.)`
    : `You are an expert SEO content writer for HotGraphic Character Profile & Natal Chart Analyzer (chart.hotgraphicksa.com).
Write a 100% original, Google-safe, positive, practical SEO article on:
Topic: ${topic}
Target keywords: ${keywords || topic}
${sourceNotes ? `Inspiration notes (rewrite completely fresh, zero copying): ${sourceNotes.slice(0, 1200)}` : ""}

Follow this exact plain-text format:
TITLE: Compelling SEO title (50-65 chars)
SLUG: short-english-url-slug-with-hyphens
META: Compelling Google meta description (130-155 chars)
KEYWORDS: keyword1, keyword2, keyword3, keyword4
HTML:
(Write 450-650 words using only clean HTML tags <h2>, <h3>, <p>, <ul><li> — no <h1>, <html>, or <script>.)`;

  let lastErr = "Gemini request failed";
  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45000);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7 }
          })
        }
      );
      const data = await res.json();
      if (!res.ok) {
        lastErr = data.error?.message || `Gemini HTTP ${res.status}`;
        continue;
      }
      const parts = data.candidates?.[0]?.content?.parts || [];
      const raw = parts.find((p) => !p.thought && typeof p.text === "string")?.text || parts[0]?.text || "";
      const cleaned = raw.replace(/^```[a-z]*\s*/i, "").replace(/```\s*$/, "").trim();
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

      if (!bodyHtml || bodyHtml.length < 120) {
        lastErr = `Empty article body from ${model}`;
        continue;
      }

      return {
        title: pick("TITLE") || topic,
        slug: slugify(pick("SLUG") || topic),
        meta_description: pick("META") || pick("TITLE") || topic,
        keywords: pick("KEYWORDS") || keywords || topic,
        language: ar ? "ar" : "en",
        body_html: bodyHtml
      };
    } catch (err) {
      lastErr = err.name === "AbortError" ? `Timed out waiting for ${model}` : err.message;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(lastErr);
}
