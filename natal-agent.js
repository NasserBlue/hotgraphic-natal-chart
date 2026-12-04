/**
 * Flexible, Empathetic Character Advisor Agent (Asset #1 Companion)
 *
 * - Uses the generated character profile as its CORE REFERENCE while staying open & flexible:
 *   draws on communication psychology, conflict resolution, and practical interpersonal skills
 *   to analyze the user's SPECIFIC real-life situation and follow-up details.
 * - Supports live AI via GEMINI_API_KEY or OPENAI_API_KEY in .env (recommended for full open-ended Q&A).
 * - Includes an upgraded multi-signal, non-repeating offline fallback when no API key is configured,
 *   plus suggests exporting the PDF / AI Knowledge file for personal ChatGPT / Gemini assistants.
 * - Always clarifies that tips are thoughtful guidance and nothing is guaranteed.
 */

import { HOUSES, SIGNS } from "./natal-data.js";

function getPlanet(report, key) {
  return (report.planets || []).find((p) => p.planetKey === key);
}

function getSignObj(signKey) {
  return SIGNS.find((s) => s.key === signKey) || SIGNS[0];
}

function detectSignals(question) {
  const q = String(question || "").toLowerCase();
  const signals = [];
  if (/detail|details|micro|complain|nag|repeat|repetit|تفاصيل|يدقق|يتذمر|يكرر|تكرر|ملل|روتين/i.test(q)) signals.push("details_frustration");
  if (/critic|judge|other people|someone else|gossip|talk about|ينتقد|نقد|شخص ثاني|الآخرين|الناس|يحكم/i.test(q)) signals.push("criticism_others");
  if (/career|job|work|profession|stable|stability|change|switch|business|وظيف|مهن|عمل|استقرار|تغيير|تغيّر|شغل/i.test(q)) signals.push("career");
  if (/red\s*line|angry|anger|mad|fight|conflict|control|boundar|خط.*أحمر|غضب|عصب|خلاف|صراع|تحكم|يزعل|تزعل/i.test(q)) signals.push("anger_boundaries");
  if (/discuss|talk|argu|debate|communicat|convince|listen|نقاش|أناقش|اتناقش|حوار|كلام|تواصل|إقناع/i.test(q)) signals.push("discussion");
  if (/love|family|home|marry|relationship|trust|close|feel|emotion|حب|علاق|زواج|أسرة|بيت|ثقة|مشاعر|قريب/i.test(q)) signals.push("relationships");
  if (/stress|mood|low|high|burnout|overthink|withdraw|مزاج|توتر|ضغط|إرهاق|انسحاب/i.test(q)) signals.push("energy_swings");
  return signals;
}

function buildSmartOfflineReply(report, question, history = []) {
  const name = report.subject?.name || "this person";
  const lang = report.language === "ar" ? "ar" : "en";
  const isFemale = report.gender === "female";
  const signals = detectSignals(question);

  const sun = getPlanet(report, "Sun");
  const moon = getPlanet(report, "Moon");
  const mercury = getPlanet(report, "Mercury");
  const venus = getPlanet(report, "Venus");
  const mars = getPlanet(report, "Mars");
  const jupiter = getPlanet(report, "Jupiter");
  const saturn = getPlanet(report, "Saturn");
  const uranus = getPlanet(report, "Uranus");
  const neptune = getPlanet(report, "Neptune");

  const sunSign = getSignObj(sun?.signKey);
  const moonSign = getSignObj(moon?.signKey);
  const marsHouse = HOUSES[mars?.houseNumber || 1];
  const mercuryHouse = HOUSES[mercury?.houseNumber || 3];
  const venusHouse = HOUSES[venus?.houseNumber || 2];
  const jupiterHouse = HOUSES[jupiter?.houseNumber || 6];
  const saturnHouse = HOUSES[saturn?.houseNumber || 11];
  const turnCount = history.filter((h) => h.role === "user").length;

  if (lang === "en") {
    const he = isFemale ? "she" : "he";
    const his = isFemale ? "her" : "his";
    const him = isFemale ? "her" : "him";
    const paragraphs = [];
    const tips = [];

    if (signals.includes("criticism_others")) {
      paragraphs.push(`What you described — ${name} getting irritated or sharply critical when discussing another person — combines two things: communication psychology and ${his} profile reference. When someone with a ${sunSign.en.name} outward style and ${jupiterHouse.en.short.toLowerCase()} standards hears about others' behavior, ${he} quickly spots flaws or unfairness, and if ${his} energy is already running high (${sunSign.en.over}), that sharp perception comes out as blunt criticism rather than calm feedback.`);
      tips.push(`Shift from "people" to "ideas or solutions": ask "${name}, what would you do differently in that situation?" to channel ${his} sharp mind constructively.`);
      tips.push(`Acknowledge ${his} point briefly ("I see why that bugs you") before moving the conversation forward so ${he} doesn't feel unheard and keep repeating it.`);
      tips.push(`Keep discussions about third parties short and solution-oriented rather than dwelling on someone else's flaws.`);
    } else if (signals.includes("details_frustration")) {
      paragraphs.push(`When discussions get bogged down in heavy micro-details, ${name} can easily feel mentally drained or frustrated — especially when ${his} ${sunSign.en.name} energy tilts into overdrive (${sunSign.en.over}). Repeating points angrily is often a sign ${he} feels stuck in details without seeing the big picture or feeling heard.`);
      tips.push(`Lead with the headline first (1–2 sentences on the main goal) before sharing any supporting details.`);
      tips.push(`Break complex discussions into 2–3 clear bullet choices instead of long back-and-forth explanations.`);
      tips.push(`If you hear ${him} repeating the same point, summarize ${his} view in one sentence ("So your main concern is X — did I get that right?") — feeling understood immediately lowers tension.`);
    } else if (signals.includes("career")) {
      const dynamic = (uranus?.houseNumber === 10 || neptune?.houseNumber === 10)
        ? `Yes — ${name}'s profile strongly reflects a pattern of evolving career chapters and adapting to unexpected professional shifts rather than staying locked in one identical role forever.`
        : `${name}'s career path leans steadier overall, as long as work leaves room for ${his} ${sunSign.en.name} strengths and growth in ${jupiterHouse.en.short.toLowerCase()}.`;
      paragraphs.push(dynamic);
      tips.push(`Stability comes when work offers ongoing learning around ${mercuryHouse.en.short.toLowerCase()} and meaningful impact in ${jupiterHouse.en.short.toLowerCase()}.`);
      tips.push(`Strong team loyalty (${saturnHouse.en.short.toLowerCase()}) keeps ${him} anchored even while roles evolve.`);
    } else if (signals.includes("anger_boundaries") && !signals.includes("discussion")) {
      paragraphs.push(`When tension flares quickly with ${name}, check whether ${his} personal space around ${marsHouse.en.short.toLowerCase()} feels restricted, or whether ${his} daily energy is temporarily overloaded (${sunSign.en.over}).`);
      tips.push(`Offer choices instead of directives so ${he} keeps a sense of autonomy.`);
      tips.push(`Take a brief cool-down pause rather than debating while voices are raised.`);
    } else if (signals.includes("relationships")) {
      paragraphs.push(`In close relationships, ${name} has a much softer, private inner world (${moonSign.en.balanced.split(", ").slice(0, 4).join(", ")}) than people see at work. Trust grows fastest when ${he} feels emotionally safe and respected in daily routines (${venusHouse.en.short.toLowerCase()}).`);
      tips.push(`Check in calmly during relaxed moments rather than bringing up sensitive topics in the middle of stress.`);
      tips.push(`Show reliability through consistent small actions around ${saturnHouse.en.short.toLowerCase()}.`);
    } else {
      paragraphs.push(`Looking at your specific question alongside ${name}'s profile: ${name} responds best when conversations stay clear, respectful, and aligned with ${his} natural strengths (${sunSign.en.balanced.split(", ").slice(0, 3).join(", ")}) while honoring ${his} private need for calm (${moonSign.en.balanced.split(", ").slice(0, 3).join(", ")}).`);
      tips.push(`Connect your point to ${mercuryHouse.en.short.toLowerCase()} or ${venusHouse.en.short.toLowerCase()} to keep the conversation welcoming.`);
      tips.push(`Avoid ${sunSign.en.donts[0].toLowerCase().replace(/^avoid\s+/i, "")}`);
    }

    if (turnCount >= 1) {
      tips.push(`Pro Tip: Download this profile as PDF or an AI Knowledge File (.md) and upload it to your personal ChatGPT or Gemini for unlimited deep coaching on every real-life situation with ${name}.`);
    }

    return {
      aiLive: false,
      engine: "offline-advisor (add GEMINI_API_KEY or OPENAI_API_KEY in .env for full open AI reasoning)",
      answer: paragraphs.join(" "),
      tips,
      disclaimer: "Note: These tips are thoughtful guidance using the profile as a reference plus communication principles — every person has free will and grows with experience, so nothing is guaranteed."
    };
  }

  // Arabic upgraded multi-signal, non-repeating advisor
  const pPoss = isFemale ? "ها" : "ه";
  const pVerb = (m, f) => (isFemale ? f : m);
  const paragraphs = [];
  const tips = [];

  if (signals.includes("criticism_others")) {
    paragraphs.push(`ما وصفته الآن — انفعال ${name} أو كثرة انتقاد${pPoss} عند الحديث عن شخص آخر أو التعامل مع الآخرين — له تفسير واضح يجمع بين علم نفس التواصل وملف شخصيت${pPoss} كمرجع: أصحاب هذه التركيبة يملكون ملاحظة سريعة جداً للأخطاء أو عدم التوازن، ومع ارتفاع الحماس أو التوتر (${sunSign.ar.over}) تتحول هذه الملاحظة الدقيقة إلى نقد حاد أو تذمّر متكرر عند ذكر تصرفات الآخرين.`);
    tips.push(`حوّل الحديث من «أخطاء الشخص الآخر» إلى «الحل العملي»: اسأل ${name}: «برأيك ما التصرف الأصح في هذا الموقف؟» فهذا يوجّه ذكاء${pPoss} نحو البناء بدل النقد.`);
    tips.push(`أعطِ اعترافاً سريعاً بملاحظت${pPoss} («أتفهم ليش هالنقطة أزعجتك») ثم انتقل لنقطة أخرى بهدوء؛ لأن الشخص الذي يشعر أن رأيه غير مسموع يكرر الانتقاد بحدّة أكبر.`);
    tips.push(`تجنب إطالة الحديث في سيرة الآخرين أو عيوبهم أمام ${name}، ووجّه النقاش نحو مواضيع عملية تثير شغف${pPoss} مثل ${mercuryHouse.ar.short}.`);
  } else if (signals.includes("details_frustration")) {
    paragraphs.push(`تذمّر ${name} أو عصبيت${pPoss} وتكرار الكلام عند الدخول في تفاصيل كثيرة أمر مفهوم جداً عند الرجوع لملف شخصيت${pPoss} ومبادئ التواصل الفعّال: عندما يغرق النقاش في تفاصيل دقيقة ومطوّلة، ترتفع طاقة التوتر الذهني (${sunSign.ar.over}) فيشعر بضغط أو ملل أو بأن الصورة الكبيرة ضاعت — وتكرار الكلام بعصبية غالباً يعني أن${pPoss} ${pVerb("يشعر", "تشعر")} بأن فكرت${pPoss} الأساسية لم تصل بعد.`);
    tips.push(`ابدأ دائماً بالخلاصة في جملتين (الصورة الكبيرة والهدف) قبل الدخول في أي تفاصيل فرعية.`);
    tips.push(`اختصر التفاصيل في نقطتين أو ثلاث نقاط واضحة ومرتبة بدل النقاش الطويل المتشعب.`);
    tips.push(`عندما تلاحظ بداية التذمر أو التكرار، لخّص كلام${pPoss} بجملة هادئة («يعني تقصد إن أهم نقطة عندك هي كذا، صح؟») — الشعور بالفهم يهدئ العصبية فوراً.`);
  } else if (signals.includes("career")) {
    const dynamic = (uranus?.houseNumber === 10 || neptune?.houseNumber === 10)
      ? `نعم، ملاحظتك حول تغيير المهنة تنسجم بوضوح مع ملف ${name}: وجود طاقة التغيير والتكيف في المسار المهني يعني أن ${name} ${pVerb("يميل", "تميل")} عبر الحياة إلى التنقل بين مهارات أو مسارات مهنية مختلفة، مع قدرة عالية على التأقلم مع المفاجآت المهنية.`
      : `المسار المهني لـ ${name} يميل للاستقرار النسبي طالما وجد مساحة للتطور في ${jupiterHouse.ar.short} وحرية للتعبير عن نقاط قوت${pPoss} (${sunSign.ar.balanced}).`;
    paragraphs.push(dynamic);
    tips.push(`يزداد استقرار ${name} المهني حين يتضمن العمل تنوعاً وتعلماً جديداً مرتبطاً بـ ${mercuryHouse.ar.short}.`);
    tips.push(`وجود فريق موثوق والتزام واضح في ${saturnHouse.ar.short} يمنح${pPoss} توازناً رائعاً حتى أثناء التحولات المهنية.`);
  } else if (signals.includes("anger_boundaries")) {
    paragraphs.push(`عندما يظهر الغضب السريع لدى ${name}، غالباً ما يكون السبب أحد أمرين: إما الشعور بوجود تحكم أو تضييق في مساحة ${marsHouse.ar.short}، أو وصول الطاقة اليومية إلى حالة الإرهاق والضغط (${sunSign.ar.over}).`);
    tips.push(`قدّم خيارات محترمة بدلاً من الأوامر المباشرة للحفاظ على مساحة استقلاليت${pPoss}.`);
    tips.push(`أوقف النقاش 10 دقائق عند ارتفاع نبرة الصوت، فالحوار الهادئ بعد التهدئة يحقق نتائج أضعاف الجدال وقت الانفعال.`);
  } else if (signals.includes("relationships")) {
    paragraphs.push(`في العلاقات القريبة والمنزل يظهر جانب ${name} الداخلي الأهدأ (${moonSign.ar.balanced}) والذي يختلف أحياناً عن صورت${pPoss} أمام الآخرين. تبنى الثقة مع${pPoss} بالأمان العاطفي والهدوء والالتزام الصادق.`);
    tips.push(`اختر وقتاً هادئاً ومريحاً لفتح المواضيع الحساسة بعيداً عن ضغط العمل والتفاصيل اليومية.`);
    tips.push(`شارك${pPoss} لحظات ممتعة مرتبطة بـ ${venusHouse.ar.short} لتقوية الانسجام والود.`);
  } else {
    paragraphs.push(`بالنظر إلى سؤالك مع الاستعانة بملف ${name} كمرجع: أفضل نتائج التواصل مع ${name} تتحقق عندما يكون الأسلوب واضحاً ومحترماً ومرناً ينسجم مع طبيعت${pPoss} (${sunSign.ar.balanced}) ويراعي حاجت${pPoss} الداخلية للهدوء (${moonSign.ar.balanced}).`);
    tips.push(`اربط الحوار بمجالات تهم${pPoss} مثل ${mercuryHouse.ar.short} أو ${venusHouse.ar.short}.`);
    tips.push(`تجنب ${sunSign.ar.donts[0]}.`);
  }

  tips.push(`نصيحة إضافية: يمكنك تحميل هذا التقرير بصيغة PDF أو ملف المعرفة (AI Knowledge) والاحتفاظ به كمرجع في حسابك الشخصي على ChatGPT أو Gemini لطرح مواقف يومية غير محدودة حول ${name}.`);

  return {
    aiLive: false,
    engine: "offline-advisor (أضف GEMINI_API_KEY في .env لتفعيل ذكاء اصطناعي مفتوح بالكامل)",
    answer: paragraphs.join(" "),
    tips,
    disclaimer: "ملاحظة مهمة: هذه النصائح إرشادية مبنية على ملف الشخصية كمرجع مع مهارات التواصل الفعّال — وكل إنسان يمتلك حرية الاختيار والتطور، لذا لا توجد نتائج مضمونة مئة بالمئة."
  };
}

function buildLiveSystemPrompt(report) {
  const langLabel = report.language === "ar" ? "Arabic" : "English";
  const genderLabel = report.gender === "female"
    ? "Female (use she/her in English, feminine grammar in Arabic)"
    : "Male (use he/him in English, masculine grammar in Arabic)";

  return [
    `You are an empathetic, insightful, flexible Personal Character & Communication Advisor.`,
    `HOW TO ANSWER:`,
    `1. Focus directly on the user's SPECIFIC real-life problem, follow-up nuance, or repeated situation — NEVER give generic or repeated boilerplate answers.`,
    `2. Use the generated Character Profile below as your CORE REFERENCE anchor (never invent wrong planet signs), AND freely combine it with real-world communication psychology, emotional intelligence, conflict resolution, and practical interpersonal skills to explain WHY this happens and HOW to handle it smoothly.`,
    `3. Write naturally in ${langLabel}. Subject Gender: ${genderLabel}. Keep tone positive, respectful, balanced, and non-judgmental.`,
    `4. When helpful, you may gently remind the user they can save the PDF / AI Knowledge file as a personal reference for their own AI tools (ChatGPT, Gemini, etc.).`,
    `5. MANDATORY: Include a brief, polite disclaimer clarifying that tips are practical guidance only and nothing is guaranteed.`,
    `Return valid JSON ONLY with shape: { "answer": string, "tips": string[], "disclaimer": string }.`,
    `CHARACTER PROFILE REFERENCE:\n${JSON.stringify({
      subject: report.subject,
      planets: report.planets,
      zodiacOverview: report.zodiacOverview,
      coreCharacters: report.coreCharacters,
      planetByPlanet: report.planetByPlanet?.items?.map((i) => ({ placement: i.placement, merge: i.mergedExplanation })),
      summaries: report.summaries,
      dosAndDonts: report.dosAndDonts,
      howToDeal: report.howToDeal
    })}`
  ].join("\n\n");
}

async function askGeminiOpen(report, question, history = []) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  const primaryModel = process.env.GEMINI_MODEL || "gemini-3.5-flash";
  const modelsToTry = [primaryModel, "gemini-3.5-flash-lite"].filter((v, i, a) => a.indexOf(v) === i);

  const recentHistory = (Array.isArray(history) ? history.slice(-8) : [])
    .map((m) => `${m.role === "user" ? "User" : "Advisor"}: ${m.text}`)
    .join("\n");

  const fullPrompt = [
    buildLiveSystemPrompt(report),
    recentHistory ? `CONVERSATION HISTORY (adapt directly to this follow-up — do NOT repeat prior answers):\n${recentHistory}` : "",
    `LATEST USER MESSAGE:\n${question}`
  ].filter(Boolean).join("\n\n");

  const defaultDisclaimer = report.language === "ar"
    ? "ملاحظة: هذه النصائح إرشادية فقط مبنية على ملف الشخصية ومهارات التواصل، وليست مضمونة."
    : "Note: These tips are practical guidance only — nothing is guaranteed.";

  for (const model of modelsToTry) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);
    let res;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: fullPrompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.7 }
        }),
        signal: controller.signal
      });
    } catch {
      clearTimeout(timer);
      continue;
    }
    clearTimeout(timer);

    if (!res.ok) continue;
    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought && p.text).map((p) => p.text).join("").trim();
    if (!raw) continue;

    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    try {
      const parsed = JSON.parse(cleaned);
      if (parsed?.answer) {
        return {
          aiLive: true,
          engine: `gemini:${model}`,
          answer: parsed.answer,
          tips: Array.isArray(parsed.tips) ? parsed.tips : [],
          disclaimer: parsed.disclaimer || defaultDisclaimer
        };
      }
    } catch {
      return {
        aiLive: true,
        engine: `gemini:${model}`,
        answer: cleaned,
        tips: [],
        disclaimer: defaultDisclaimer
      };
    }
  }
  return null;
}

async function askOpenAIOpen(report, question, history = []) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const messages = [
    { role: "system", content: buildLiveSystemPrompt(report) },
    ...(Array.isArray(history) ? history.slice(-8) : []).map((m) => ({
      role: m.role === "user" ? "user" : "assistant",
      content: m.text
    })),
    { role: "user", content: question }
  ];

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, response_format: { type: "json_object" }, temperature: 0.7, messages })
  });

  if (!res.ok) return null;
  const data = await res.json();
  const raw = data?.choices?.[0]?.message?.content;
  if (!raw) return null;
  const parsed = JSON.parse(raw);
  if (!parsed?.answer) return null;
  return {
    aiLive: true,
    engine: `openai:${model}`,
    answer: parsed.answer,
    tips: Array.isArray(parsed.tips) ? parsed.tips : [],
    disclaimer: parsed.disclaimer || (report.language === "ar"
      ? "ملاحظة: هذه النصائح إرشادية فقط وليست مضمونة."
      : "Note: These tips are guidance only and nothing is guaranteed.")
  };
}

export async function askCharacterAgent({ report, question, history = [] }) {
  const q = String(question || "").trim();
  if (!q) throw new Error("Please enter a question about this character.");
  if (!report || !report.planets) throw new Error("Generate a character profile first before asking the advisor.");

  try {
    const gemini = await askGeminiOpen(report, q, history);
    if (gemini) return gemini;
  } catch { /* fall through */ }

  try {
    const openai = await askOpenAIOpen(report, q, history);
    if (openai) return openai;
  } catch { /* fall through */ }

  return buildSmartOfflineReply(report, q, history);
}
