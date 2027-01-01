/**
 * Live AI Relationship Advisor for HotGraphic Asset #2 (Two-Person Compatibility)
 * Grounded in BOTH Person A & Person B charts + Nasser's positive, non-judgmental philosophy.
 */

import { callAiChat, hasAnyAiKey } from "./ai-failover.js";

export async function askCompatibilityAgent({ report, question, history = [] } = {}) {
  const ar = report?.language !== "en";
  const q = String(question || "").trim();
  if (!q) throw new Error(ar ? "يرجى كتابة سؤالك أولاً." : "Please enter your question first.");

  const nameA = report?.personA?.name || "Person A";
  const nameB = report?.personB?.name || "Person B";
  const disclaimer = ar
    ? "هذه النصائح إرشادية وإيجابية للتوضيح فقط وليست مضمونة أو قواعد صارمة — القرار دائماً بيدك."
    : "These tips are warm, practical suggestions for illustration only — nothing is guaranteed, and the choice is always yours.";

  if (hasAnyAiKey()) {
    const context = JSON.stringify({
      personA: report?.personA,
      personB: report?.personB,
      relationship: report?.relationshipLabel,
      elementChemistry: report?.elementChemistry?.headline,
      balances: (report?.balancingCatches || []).map((x) => x.title),
      differentWorlds: (report?.differentWorldCatches || []).map((x) => x.title),
      charts: report?._charts
    });

    const gA = report?.personA?.gender === "female" ? (ar ? "أنثى" : "Female") : (ar ? "ذكر" : "Male");
    const gB = report?.personB?.gender === "female" ? (ar ? "أنثى" : "Female") : (ar ? "ذكر" : "Male");
    const systemInstruction = ar
      ? `أنت مستشار علاقات وشخصيات ذكي يتبع منهج HotGraphic:
- التزم بدقة بصيغة المذكر والمؤنث: ${nameA} (${gA}) و${nameB} (${gB}).
- بدون أرقام توافق ولا تنصح بالانفصال، ولا تقل عبارة "هذا التقرير إيجابي 100%".
- العناصر: هوائي = أهل الفكر، ناري = أهل الطاقة، ترابي = أهل الأمان، مائي = أهل المشاعر.
- تحدث بلغة إنسانية دافئة ومباشرة عن ${nameA} و${nameB} بدون مصطلحات فلكية معقدة، وأعطِ مثالاً عملياً واقعياً.
بيانات التقرير: ${context}
أجب بصيغة JSON فقط: {"answer":"إجابة دافئة وواضحة ومحددة للسؤال","tips":["نصيحة عملية 1","نصيحة عملية 2","نصيحة عملية 3"]}`
      : `You are a warm, perceptive HotGraphic Relationship Advisor:
- Strictly respect exact gender pronouns: ${nameA} (${gA}) and ${nameB} (${gB}).
- Zero scores, never advise breaking up.
- Elements: Air = Thinkers, Fire = Energy, Earth = Security, Water = Feelings.
- Speak warmly and clearly about ${nameA} and ${nameB} with zero planet jargon, including a concrete real-life tip.
Report data: ${context}
Return ONLY valid JSON: {"answer":"Clear, warm, tailored answer","tips":["Practical tip 1","Practical tip 2","Practical tip 3"]}`;

    const res = await callAiChat({
      systemInstruction,
      history,
      question: q,
      temperature: 0.7,
      maxTokens: 1200,
      timeoutMs: 18000,
      jsonMode: true
    });
    if (res.ok && res.data?.answer) {
      return {
        aiLive: true,
        model: res.model,
        answer: String(res.data.answer).trim(),
        tips: Array.isArray(res.data.tips) ? res.data.tips.slice(0, 4) : [],
        disclaimer
      };
    }
  }

  return {
    aiLive: false,
    answer: ar
      ? `لفهم هذا الموقف بين ${nameA} و${nameB} بشكل أفضل، تذكّر أن ${nameA} ينطلق من طبيعة (${report?.personA?.element?.role || ""}) بينما ${nameB} ينطلق من (${report?.personB?.element?.role || ""}). عندما يحترم كل طرف أسلوب الآخر دون محاولة تغييره يهدأ الحوار وتقوى العلاقة فوراً.`
      : `To navigate this smoothly between ${nameA} and ${nameB}, keep in mind ${nameA} leads with ${report?.personA?.element?.role || ""} while ${nameB} leads with ${report?.personB?.element?.role || ""}. Respecting each other's natural pace keeps the bond warm and relaxed.`,
    tips: ar
      ? [
          "اختر وقتاً هادئاً للحديث بدون استعجال أو ضغط.",
          "ابدأ بتقدير نقطة إيجابية حقيقية في الطرف الآخر قبل طرح رأيك.",
          "تذكّر أن اختلاف الاهتمامات طبيعي تماماً وليس موقفاً شخصياً ضدك."
        ]
      : [
          "Pick a relaxed moment to talk without urgency.",
          "Open by appreciating something genuine about the other person.",
          "Remember that different interests are completely normal and never personal."
        ],
    disclaimer
  };
}
