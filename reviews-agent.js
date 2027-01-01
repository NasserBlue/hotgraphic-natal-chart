/**
 * HotGraphic Zodiac — AI Review Moderation & Consensus Summary Agent
 * - Auto-publishes honest verified reviews immediately (`status: "approved"`).
 * - Flags ONLY spam, links, abuse, profanity, or gibberish (`status: "flagged"`) for Admin review.
 * - Maintains a live bilingual AI Consensus Summary of what verified readers found accurate & actionable.
 */

import { callAiJson } from "./ai-failover.js";

function quickRuleCheck(text) {
  const s = String(text || "").trim();
  if (!s) return { flag: false, reason: "" };
  if (/(https?:\/\/|www\.|\.com\/|\.net\/|t\.me\/|wa\.me\/|bit\.ly)/i.test(s)) {
    return { flag: true, reason: "Contains external link / possible spam" };
  }
  if (/(.)\1{9,}/.test(s)) {
    return { flag: true, reason: "Repeated character spam / gibberish" };
  }
  if (/\b(fuck|shit|bitch|asshole|whore|porn|viagra|casino|crypto\s*scam)\b/i.test(s) || /(كلب\s*ابن|قحبة|شرموط|عاهرة|ابن\s*الكلب|يلعن\s*امك|كس\s*امك)/i.test(s)) {
    return { flag: true, reason: "Abusive or profane language detected" };
  }
  return { flag: false, reason: "" };
}

async function callGeminiJson(prompt, timeoutMs = 15000) {
  const res = await callAiJson({ prompt, temperature: 0.25, maxTokens: 1024, timeoutMs });
  return res.ok ? res.data : null;
}

export async function moderateReviewWithAI({
  rating,
  accuracyRating,
  accuratePoint = "",
  attentionPoint = "",
  actionTaken = "",
  displayName = "",
  productName = "HotGraphic Zodiac & Natal Chart"
}) {
  const combined = [displayName, accuratePoint, attentionPoint, actionTaken].filter(Boolean).join(" | ");
  const rule = quickRuleCheck(combined);
  if (rule.flag) return { status: "flagged", flagReason: rule.reason, aiChecked: true };
  if (combined.replace(/\s+/g, "").length < 3) return { status: "approved", flagReason: "", aiChecked: true };

  const prompt = `You are a fair moderation agent for ${productName} verified customer reviews.
Decide ONLY whether this review is spam, advertising, hate speech, severe profanity, or meaningless gibberish.
IMPORTANT: Honest critical feedback or low ratings (1-3 stars) are VALUABLE and must be APPROVED (isSpamOrAbuse = false).

Review data:
- Rating: ${rating}/5, Accuracy: ${accuracyRating}/5
- Display Name: ${displayName || "Anonymous"}
- Most accurate insight: ${accuratePoint || "(none)"}
- Needs attention: ${attentionPoint || "(none)"}
- Real help / action taken: ${actionTaken || "(none)"}

Return ONLY valid JSON:
{ "isSpamOrAbuse": false, "flagReason": "", "sentiment": "positive" | "mixed" | "constructive" }`;

  const parsed = await callGeminiJson(prompt, 12000);
  if (parsed && typeof parsed.isSpamOrAbuse === "boolean") {
    return {
      status: parsed.isSpamOrAbuse ? "flagged" : "approved",
      flagReason: parsed.isSpamOrAbuse ? String(parsed.flagReason || "Flagged by AI moderator").slice(0, 180) : "",
      sentiment: parsed.sentiment || "positive",
      aiChecked: true
    };
  }
  return { status: "approved", flagReason: "", sentiment: "positive", aiChecked: false };
}

export function computeReviewMetrics(approvedReviews = []) {
  const count = approvedReviews.length;
  if (!count) return { count: 0, avgRating: 0, avgAccuracy: 0, accuracyPct: 0 };
  const sumR = approvedReviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
  const sumA = approvedReviews.reduce((acc, r) => acc + (Number(r.accuracyRating) || Number(r.rating) || 5), 0);
  const avgRating = Number((sumR / count).toFixed(1));
  const avgAccuracy = Number((sumA / count).toFixed(1));
  return { count, avgRating, avgAccuracy, accuracyPct: Math.round((avgAccuracy / 5) * 100) };
}

export async function summarizeReviewsWithAI(approvedReviews = [], productName = "HotGraphic Zodiac & Natal Chart") {
  const metrics = computeReviewMetrics(approvedReviews);
  if (!approvedReviews.length) {
    return { ...metrics, summaryAr: "", summaryEn: "", topThemesAr: [], topThemesEn: [], updatedAt: new Date().toISOString() };
  }
  const sampleText = approvedReviews
    .slice(0, 25)
    .map(
      (r, i) =>
        `#${i + 1} (${r.rating}/5, Accuracy ${r.accuracyRating}/5, Sign: ${r.styleBadge || "Reader"}): Accurate="${r.accuratePoint || ""}" | Attention="${r.attentionPoint || ""}" | Action="${r.actionTaken || ""}"`
    )
    .join("\n");

  const prompt = `Summarize REAL verified reader reviews for ${productName} honestly and concisely without inventing facts.
Metrics: ${metrics.count} verified reviews · Avg ${metrics.avgRating}/5 · Accuracy ${metrics.accuracyPct}%.
Reviews:
${sampleText}

Return ONLY valid JSON:
{
  "summaryAr": "2-sentence natural Arabic consensus summary of what readers found most accurate and how it helped them.",
  "summaryEn": "2-sentence natural English consensus summary of what readers found most accurate and how it helped them.",
  "topThemesAr": ["Theme 1", "Theme 2", "Theme 3"],
  "topThemesEn": ["Theme 1", "Theme 2", "Theme 3"]
}`;

  const parsed = await callGeminiJson(prompt, 15000);
  if (parsed && (parsed.summaryAr || parsed.summaryEn)) {
    return {
      ...metrics,
      summaryAr: String(parsed.summaryAr || "").slice(0, 500),
      summaryEn: String(parsed.summaryEn || "").slice(0, 500),
      topThemesAr: Array.isArray(parsed.topThemesAr) ? parsed.topThemesAr.slice(0, 4).map((x) => String(x).slice(0, 120)) : [],
      topThemesEn: Array.isArray(parsed.topThemesEn) ? parsed.topThemesEn.slice(0, 4).map((x) => String(x).slice(0, 120)) : [],
      updatedAt: new Date().toISOString()
    };
  }
  return {
    ...metrics,
    summaryAr: `بناءً على ${metrics.count} تقييماً موثّقاً بمتوسط ${metrics.avgRating} من 5 ونسبة دقة ${metrics.accuracyPct}%، أشاد القرّاء بصدق قراءة الشخصية وتوازن التوجيه العملي.`,
    summaryEn: `Across ${metrics.count} verified reviews averaging ${metrics.avgRating}/5 (${metrics.accuracyPct}% reported accuracy), readers highlight the depth of the character insights and practical guidance.`,
    topThemesAr: [],
    topThemesEn: [],
    updatedAt: new Date().toISOString()
  };
}
