/**
 * Autonomous SEO Marketing Agent for HotGraphic Asset #1 (chart.hotgraphicksa.com)
 *
 * Phase 1: Scans Salla zodiac blogs (https://hotgraphicksa.com/ar/blog-1.xml), reads each post's ideas,
 *          and generates a 100% original, deeper, Google-safe Arabic SEO article (zero duplicate copy)
 *          published directly on chart.hotgraphicksa.com/articles/<slug>.
 *
 * Phase 2: Once all Salla zodiac blogs are completed, uses Gemini to build a deep Customer Profile
 *          (demographics, ages, trigger emotions, fears, where to find them, search intent,
 *           valuable content, and scroll-stopping hooks) + optional Google Search Console keywords,
 *          queues fresh high-intent SEO topics, and publishes 1 original article per daily run.
 */

import { getSeoAgentState, saveSeoAgentState, saveSeoArticle, listSeoArticles } from "./db.js";
import { generateSeoArticleWithGemini } from "./seo.js";

const SALLA_BLOG_SITEMAP = "https://hotgraphicksa.com/ar/blog-1.xml";
const ZODIAC_INCLUDE_RX = /(برج|أبراج|ابراج|الأبراج|الابراج|الحمل|الثور|الجوزاء|السرطان|الأسد|الاسد|العذراء|الميزان|العقرب|القوس|الجدي|الدلو|الحوت|فلك|خريطة|شخصي|توافق|الزودياك|كوكب|كواكب|طالع)/;
const ZODIAC_EXCLUDE_RX = /(التوعية-بالسرطان|بطاقات-دعوة-للمولود|لوحات-اسماء-مواليد|لوحة-قماشية-مطبوعة|تشكيلة-لوحات-فنية)/;

function decodeTitleFromUrl(url) {
  try {
    const decoded = decodeURIComponent(url);
    const parts = decoded.split("/blog/")[1]?.split("/")[0] || "";
    return parts.replace(/-/g, " ").trim();
  } catch {
    return "";
  }
}

function stripHtmlToText(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&amp;|&quot;|&#\d+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function scanSallaZodiacBlogs() {
  const res = await fetch(SALLA_BLOG_SITEMAP, {
    headers: { "User-Agent": "HotGraphic-SEO-Agent/1.0" }
  });
  if (!res.ok) throw new Error(`Failed to read Salla blog sitemap (HTTP ${res.status})`);
  const xml = await res.text();
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());

  const zodiacItems = [];
  for (const rawUrl of locs) {
    const decoded = decodeURIComponent(rawUrl);
    if (!ZODIAC_INCLUDE_RX.test(decoded) || ZODIAC_EXCLUDE_RX.test(decoded)) continue;
    zodiacItems.push({
      url: rawUrl,
      title: decodeTitleFromUrl(rawUrl)
    });
  }

  const { state } = await getSeoAgentState();
  const doneSet = new Set(state.processedUrls || []);
  const pending = zodiacItems.filter((item) => !doneSet.has(item.url));
  state.sallaQueue = zodiacItems;
  state.phase = pending.length > 0 ? "phase1-salla" : "phase2-customer-profile";
  const saved = await saveSeoAgentState(state);

  return {
    storage: saved.storage,
    totalSallaBlogs: locs.length,
    zodiacFound: zodiacItems.length,
    pendingCount: pending.length,
    processedCount: doneSet.size,
    phase: state.phase
  };
}

export async function fetchSallaPostNotes(url) {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 HotGraphic-SEO-Agent/1.0" },
      signal: controller.signal
    });
    clearTimeout(t);
    if (!res.ok) return "";
    const html = await res.text();
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const mainMatch = html.match(/<article[\s\S]*?<\/article>/i) || html.match(/<main[\s\S]*?<\/main>/i);
    const title = titleMatch ? stripHtmlToText(titleMatch[1]) : "";
    const body = stripHtmlToText(mainMatch ? mainMatch[0] : html).slice(0, 5000);
    return `${title}\n${body}`.trim();
  } catch {
    return "";
  }
}

export async function generateCustomerProfileWithGemini({
  title = "تحليل الشخصية الشامل من تاريخ الميلاد والبرج والخريطة الفلكية (HotGraphic)",
  gscKeywords = "",
  existingTitles = []
} = {}) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const models = [
    process.env.SEO_GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3.6-flash",
    "gemini-3.7-flash",
    "gemini-3.8-flash",
    process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash"
  ].filter((v, i, a) => v && a.indexOf(v) === i);
  if (!apiKey) throw new Error("GEMINI_API_KEY is required.");

  const prompt = `أنت خبير تسويق رقمي وخبير SEO متخصص في الجمهور العربي (السعودية، الخليج، العراق، ليبيا، تونس، والعالم العربي).
أعطني ملف العميل المثالي (Customer Profile) المفصّل للموضوع/المنتج التالي:
"${title}"

${gscKeywords ? `كلمات بحث حقيقية من Google Search Console للجمهور المستهدف:\n${gscKeywords.slice(0, 1500)}\n` : ""}
${existingTitles.length ? `مقالات منشورة مسبقاً (لا تكررها أبداً، اقترح مواضيع وزوايا جديدة تماماً):\n- ${existingTitles.slice(0, 35).join("\n- ")}\n` : ""}

أعد النتيجة بصيغة JSON فقط بدون أي نص خارج JSON:
{
  "targetTitle": "${title.replace(/"/g, "'")}",
  "demographics": "الديموغرافيا والبلدان والفئات الاجتماعية",
  "ageRanges": "الفئات العمرية الأكثر تفاعلاً وشراءً",
  "triggerEmotions": ["مشاعر محفزة 1", "مشاعر محفزة 2", "مشاعر محفزة 3", "مشاعر محفزة 4"],
  "fears": ["مخاوف أو تحديات 1", "مخاوف أو تحديات 2", "مخاوف أو تحديات 3"],
  "whereToFindThem": ["منصة/مجتمع 1", "منصة/مجتمع 2", "منصة/مجتمع 3", "منصة/مجتمع 4"],
  "whatTheyLookFor": ["ماذا يبحثون عنه في جوجل 1", "ماذا يبحثون عنه 2", "ماذا يبحثون عنه 3", "ماذا يبحثون عنه 4"],
  "valuableContent": ["نوع محتوى قيّم 1", "نوع محتوى قيّم 2", "نوع محتوى قيّم 3"],
  "attractiveHooks": ["خطاف جذاب 1 يجذب القارئ فوراً", "خطاف جذاب 2", "خطاف جذاب 3", "خطاف جذاب 4", "خطاف جذاب 5"],
  "articleIdeas": [
    {
      "topic": "عنوان مقال SEO عربي جذاب ومطلوب جداً في البحث",
      "keywords": "كلمة1, كلمة2, كلمة3",
      "hook": "الخطاف العاطفي المناسب لافتتاح المقال"
    }
  ]
}
ملاحظة مهمة: ضع 10 أفكار مقالات جديدة وعالية البحث في مصفوفة articleIdeas، بأسلوب إيجابي وعملي يربط القارئ بتجربة تحليل الشخصية المجاني لأول مرة.`;

  let lastErr = "Gemini request failed";
  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 55000);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.7
            }
          })
        }
      );
      const data = await res.json();
      if (!res.ok) {
        lastErr = data.error?.message || `Gemini HTTP ${res.status}`;
        continue;
      }
      const parts = data.candidates?.[0]?.content?.parts || [];
      const textPart = parts.find((p) => !p.thought && typeof p.text === "string")?.text || parts[0]?.text || "";
      const profile = JSON.parse(textPart.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim());
      profile.generatedAt = new Date().toISOString();
      return profile;
    } catch (err) {
      lastErr = err.name === "AbortError" ? `Timed out waiting for ${model}` : err.message;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(lastErr);
}

export async function refreshCustomerProfile({ title, gscKeywords } = {}) {
  const { state } = await getSeoAgentState();
  const existingArticles = await listSeoArticles(100);
  const existingTitles = existingArticles.map((a) => a.title);

  if (typeof gscKeywords === "string") {
    state.gscKeywords = gscKeywords.trim();
  }

  const profile = await generateCustomerProfileWithGemini({
    title: title?.trim() || state.customerProfile?.targetTitle || "تحليل الشخصية الشامل من تاريخ الميلاد والبرج والخريطة الفلكية",
    gscKeywords: state.gscKeywords,
    existingTitles
  });

  state.customerProfile = profile;
  const newIdeas = Array.isArray(profile.articleIdeas) ? profile.articleIdeas : [];
  const existingQueued = new Set((state.topicQueue || []).map((x) => x.topic));
  for (const idea of newIdeas) {
    if (idea?.topic && !existingQueued.has(idea.topic)) {
      state.topicQueue.push({
        topic: String(idea.topic).trim(),
        keywords: String(idea.keywords || "").trim(),
        hook: String(idea.hook || "").trim()
      });
    }
  }
  const saved = await saveSeoAgentState(state);
  return { storage: saved.storage, profile, queuedTopics: state.topicQueue.length };
}

/**
 * Runs 1 single autonomous SEO marketing step (publishes 1 original article):
 * - Phase 1: Next pending Salla zodiac blog -> regenerate 100% uniquely -> publish
 * - Phase 2: Once all Salla zodiac blogs are done -> use Gemini Customer Profile + GSC keywords -> publish
 */
export async function runSeoAutopilotStep() {
  let { state } = await getSeoAgentState();

  // Auto-scan Salla on the very first run if queue is empty and no URLs processed yet
  if ((!state.sallaQueue || state.sallaQueue.length === 0) && (!state.processedUrls || state.processedUrls.length === 0)) {
    await scanSallaZodiacBlogs();
    ({ state } = await getSeoAgentState());
  }

  const existingArticles = await listSeoArticles(30);
  const doneSet = new Set(state.processedUrls || []);
  const nextSalla = (state.sallaQueue || []).find((item) => !doneSet.has(item.url));

  if (nextSalla) {
    state.phase = "phase1-salla";
    const notes = await fetchSallaPostNotes(nextSalla.url);
    const topic = nextSalla.title || "تحليل الشخصية من تاريخ الميلاد والأبراج";
    const generated = await generateSeoArticleWithGemini({
      topic,
      language: "ar",
      keywords: `${topic}, تحليل الشخصية, الأبراج, الخريطة الفلكية`,
      sourceNotes: notes,
      existingArticles
    });
    const savedArticle = await saveSeoArticle(generated);

    state.processedUrls = [...doneSet, nextSalla.url];
    const remainingSalla = (state.sallaQueue || []).filter((i) => !state.processedUrls.includes(i.url)).length;
    if (remainingSalla === 0) state.phase = "phase2-customer-profile";
    state.lastRunAt = new Date().toISOString();
    state.runHistory = [
      {
        at: state.lastRunAt,
        phase: "phase1-salla",
        sourceUrl: nextSalla.url,
        title: savedArticle.article.title,
        slug: savedArticle.article.slug,
        url: `/articles/${savedArticle.article.slug}`
      },
      ...(state.runHistory || []).slice(0, 49)
    ];
    await saveSeoAgentState(state);

    return {
      ok: true,
      phase: "phase1-salla",
      remainingSalla,
      article: savedArticle.article,
      url: `/articles/${encodeURIComponent(savedArticle.article.slug)}`,
      storage: savedArticle.storage
    };
  }

  // Phase 2: All Salla zodiac blogs are complete -> Customer Profile + GSC Keywords Autopilot!
  state.phase = "phase2-customer-profile";
  if (!state.customerProfile || !state.topicQueue || state.topicQueue.length === 0) {
    await refreshCustomerProfile({});
    ({ state } = await getSeoAgentState());
  }

  const nextIdea = (state.topicQueue || []).shift();
  if (!nextIdea) {
    throw new Error("No Phase 2 article ideas queued — refresh Customer Profile first.");
  }

  const profileSummary = state.customerProfile
    ? `الجمهور المستهدف: ${state.customerProfile.demographics || ""} (${state.customerProfile.ageRanges || ""}).
المشاعر المحفزة: ${(state.customerProfile.triggerEmotions || []).join("، ")}.
المخاوف: ${(state.customerProfile.fears || []).join("، ")}.
الخطاف الافتتاحي المقترح: ${nextIdea.hook || (state.customerProfile.attractiveHooks || [])[0] || ""}`
    : "";

  const generated = await generateSeoArticleWithGemini({
    topic: nextIdea.topic,
    language: "ar",
    keywords: nextIdea.keywords || nextIdea.topic,
    sourceNotes: profileSummary,
    existingArticles
  });
  const savedArticle = await saveSeoArticle(generated);

  state.lastRunAt = new Date().toISOString();
  state.runHistory = [
    {
      at: state.lastRunAt,
      phase: "phase2-customer-profile",
      title: savedArticle.article.title,
      slug: savedArticle.article.slug,
      url: `/articles/${savedArticle.article.slug}`
    },
    ...(state.runHistory || []).slice(0, 49)
  ];
  await saveSeoAgentState(state);

  return {
    ok: true,
    phase: "phase2-customer-profile",
    remainingTopics: state.topicQueue.length,
    article: savedArticle.article,
    url: `/articles/${encodeURIComponent(savedArticle.article.slug)}`,
    storage: savedArticle.storage
  };
}
