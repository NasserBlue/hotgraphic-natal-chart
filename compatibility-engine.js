/**
 * HotGraphic Asset #2 — Two-Person Positive Zodiac & Character Compatibility Engine (v2 Full Generative)
 *
 * Key upgrades:
 * - Strict Arabic & English gender grammar (Male / Female separately for Person A & Person B).
 * - Part 1 (Core Chemistry): Analyzes BOTH Sun (Outer) + Moon (Inner) for both people, explicitly catching
 *   Cross-Core resonance (e.g., Person B's Outer Sun matching/complementing Person A's Inner Moon).
 * - Merged Part 2 (Balance & Natural Flow): Combines ~180° balancing (grouping multi-planet clusters into 1 point!)
 *   + Air<->Fire / Earth<->Water natural flow — 100% generative explanation FIRST, custom title SECOND, zero repetition!
 * - Part 3 (Challenges & Points to Watch): Explains differences/challenges gently with a concrete real-life
 *   situation + practical "How to Handle It" for every single point.
 * - Part 4 (3+3 Natural Keys): 3 flowing, natural insights with real-life examples for Person A + 3 for Person B.
 * - Part 5 (5–6 Mutual-Gain Opportunities): Deeply touching, generative synergies WITH a concrete real-life example each!
 * - Zero scores/percentages; no "100% positive" self-label boilerplate.
 */

import { computeNatalChart, resolveCityTimezone } from "./natal-engine.js";

// Deterministic in-memory cache so regenerating the exact same two people returns the exact same core report!
const COMPAT_CACHE = new Map();
const COMPAT_CACHE_MAX = 250;

function computeSignatureHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h % 2147483647) || 42;
}

const ELEMENT_META = {
  Air: {
    en: { name: "Air", role: "Thinkers", desc: "ideas, open dialogue, curiosity, and mental clarity" },
    ar: { name: "هوائي", role: "أهل الفكر والحوار", desc: "الأفكار، الحوار المفتوح، الفضول، ووضوح الذهن" }
  },
  Fire: {
    en: { name: "Fire", role: "Energy", desc: "enthusiasm, courage, momentum, and inspiring action" },
    ar: { name: "ناري", role: "أهل الطاقة والحماس", desc: "الحماس، المبادرة، الطاقة الحيوية، والانطلاق نحو الفعل" }
  },
  Earth: {
    en: { name: "Earth", role: "Security", desc: "stability, practical reliability, comfort, and steady building" },
    ar: { name: "ترابي", role: "أهل الأمان والاستقرار", desc: "الاستقرار، الأمان العملي، الموثوقية، والبناء الثابت" }
  },
  Water: {
    en: { name: "Water", role: "Feelings", desc: "emotional depth, empathy, intuition, and heartfelt loyalty" },
    ar: { name: "مائي", role: "أهل المشاعر والعمق", desc: "المشاعر العميقة، الاحتواء، الحدس، والوفاء العاطفي" }
  }
};

const REL_LABELS = {
  love: { en: "Marriage & Romantic Partnership", ar: "الزواج والعلاقة العاطفية", ctxAr: "في الحياة الزوجية والعاطفية", ctxEn: "in romantic & married life" },
  family: { en: "Family Bond", ar: "العلاقة العائلية", ctxAr: "في المحيط العائلي", ctxEn: "within family life" },
  friendship: { en: "Friendship", ar: "الصداقة", ctxAr: "في الصداقة والأنشطة المشتركة", ctxEn: "in friendship and hanging out" },
  work: { en: "Work & Business Partnership", ar: "العمل والشراكة المهنية", ctxAr: "في العمل والمشاريع المشتركة", ctxEn: "at work and in business projects" },
  general: { en: "General Understanding", ar: "فهم عام للعلاقة", ctxAr: "في التعامل اليومي", ctxEn: "in everyday interaction" }
};

function angleDiff(a, b) {
  const d = Math.abs((a - b) % 360);
  return d > 180 ? 360 - d : d;
}

function classifyElementPair(e1, e2) {
  if (e1 === e2) return "same";
  if ((e1 === "Air" && e2 === "Fire") || (e1 === "Fire" && e2 === "Air")) return "air-fire";
  if ((e1 === "Earth" && e2 === "Water") || (e1 === "Water" && e2 === "Earth")) return "earth-water";
  return "different-worlds";
}

function buildDualEmblemSvg(reportA, reportB, relLabel, ar) {
  const sunA = reportA.placements.find((p) => p.planetKey === "Sun");
  const moonA = reportA.placements.find((p) => p.planetKey === "Moon");
  const sunB = reportB.placements.find((p) => p.planetKey === "Sun");
  const moonB = reportB.placements.find((p) => p.planetKey === "Moon");
  const nameA = String(reportA.subject.name || "Person A").slice(0, 18);
  const nameB = String(reportB.subject.name || "Person B").slice(0, 18);
  const titleText = ar ? `دليل التوافق وفهم العلاقة — ${relLabel}` : `Relationship & Understanding Guide — ${relLabel}`;
  const subA = ar ? `خارجي: ${sunA?.signName} · داخلي: ${moonA?.signName}` : `Outer: ${sunA?.signName} · Inner: ${moonA?.signName}`;
  const subB = ar ? `خارجي: ${sunB?.signName} · داخلي: ${moonB?.signName}` : `Outer: ${sunB?.signName} · Inner: ${moonB?.signName}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 205" style="width:100%;max-width:760px;height:auto;border-radius:16px;display:block;margin:0 auto;direction:ltr;">
  <defs>
    <linearGradient id="hgMatchBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#393747"/>
      <stop offset="100%" stop-color="#2c2a38"/>
    </linearGradient>
  </defs>
  <rect width="760" height="205" rx="16" fill="url(#hgMatchBg)"/>
  <rect x="0" y="197" width="760" height="8" rx="4" fill="#F24F26"/>

  <text x="380" y="32" text-anchor="middle" fill="#D1D1D1" font-size="14" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">${titleText}</text>

  <!-- Person A -->
  <circle cx="155" cy="102" r="44" fill="#2c2a38" stroke="#F24F26" stroke-width="3"/>
  <text x="155" y="100" text-anchor="middle" fill="#FFFFFF" font-size="28">${sunA?.signSymbol || "✦"}</text>
  <text x="155" y="124" text-anchor="middle" fill="#F24F26" font-size="12" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">${sunA?.signName || ""}</text>
  <text x="155" y="166" text-anchor="middle" fill="#FFFFFF" font-size="13.5" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">${nameA}</text>
  <text x="155" y="185" text-anchor="middle" fill="#D1D1D1" font-size="11" font-family="Tajawal, Segoe UI, sans-serif">${subA}</text>

  <!-- Center Bridge -->
  <line x1="215" y1="102" x2="545" y2="102" stroke="#F24F26" stroke-width="2" stroke-dasharray="6,6" opacity="0.8"/>
  <circle cx="380" cy="102" r="28" fill="#F24F26"/>
  <text x="380" y="110" text-anchor="middle" fill="#FFFFFF" font-size="22" font-weight="800">⇄</text>
  <text x="380" y="152" text-anchor="middle" fill="#D1D1D1" font-size="12" font-family="Tajawal, Segoe UI, sans-serif">${ar ? "تفهّم · توازن · مكاسب مشتركة" : "Understanding · Balance · Mutual Gain"}</text>

  <!-- Person B -->
  <circle cx="605" cy="102" r="44" fill="#2c2a38" stroke="#F24F26" stroke-width="3"/>
  <text x="605" y="100" text-anchor="middle" fill="#FFFFFF" font-size="28">${sunB?.signSymbol || "✦"}</text>
  <text x="605" y="124" text-anchor="middle" fill="#F24F26" font-size="12" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">${sunB?.signName || ""}</text>
  <text x="605" y="166" text-anchor="middle" fill="#FFFFFF" font-size="13.5" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">${nameB}</text>
  <text x="605" y="185" text-anchor="middle" fill="#D1D1D1" font-size="11" font-family="Tajawal, Segoe UI, sans-serif">${subB}</text>
</svg>`;
}

/**
 * Extracts exact geometric cross-chart facts (Sun+Moon cross-resonance, grouped 180° balancing clusters,
 * Air-Fire/Earth-Water same-page aspects, and ~90° challenge/different-interest catches)
 * to feed into Gemini so EVERY section is grounded in real math yet written in vivid, non-repetitive prose.
 */
function extractChartSignals(reportA, reportB) {
  const pA = reportA.placements || [];
  const pB = reportB.placements || [];
  const get = (arr, k) => arr.find((p) => p.planetKey === k);

  const sunA = get(pA, "Sun"), moonA = get(pA, "Moon");
  const sunB = get(pB, "Sun"), moonB = get(pB, "Moon");

  // 1) Sun + Moon 4-way Core Resonance (including Outer B <-> Inner A and Outer A <-> Inner B!)
  const coreLinks = [];
  const corePairs = [
    ["A_Outer(Sun)", sunA, "B_Outer(Sun)", sunB],
    ["A_Inner(Moon)", moonA, "B_Inner(Moon)", moonB],
    ["A_Inner(Moon)", moonA, "B_Outer(Sun)", sunB],
    ["A_Outer(Sun)", sunA, "B_Inner(Moon)", moonB]
  ];
  for (const [labelA, plA, labelB, plB] of corePairs) {
    if (!plA || !plB) continue;
    const diff = angleDiff(plA.longitude, plB.longitude);
    const elRel = classifyElementPair(plA.elementKey, plB.elementKey);
    const sameSign = plA.signIndex === plB.signIndex;
    const oppositeSign = Math.abs((plA.signIndex - plB.signIndex + 12) % 12) === 6;
    coreLinks.push({
      pair: `${labelA} [${plA.signName}/${plA.elementKey}] <-> ${labelB} [${plB.signName}/${plB.elementKey}]`,
      angle: Math.round(diff),
      relation: sameSign
        ? "EXACT_SAME_SIGN"
        : oppositeSign
          ? "COMPLEMENTARY_180_BALANCE"
          : elRel === "air-fire" || elRel === "earth-water" || elRel === "same"
            ? `NATURAL_FLOW(${elRel})`
            : "DIFFERENT_WORLDS"
    });
  }

  // 2) Group ~180° Balancing Catches (so 2+ planets balancing 1 planet become ONE merged cluster!)
  const rawBalances = [];
  const rawSamePage = [];
  const rawChallenges = [];
  const prio = { Sun: 1, Moon: 2, Mercury: 3, Venus: 4, Mars: 5, Jupiter: 6, Saturn: 7, Uranus: 8, Neptune: 9, Pluto: 10 };

  for (const a of pA) {
    for (const b of pB) {
      const diff = angleDiff(a.longitude, b.longitude);
      const signDist = Math.min((a.signIndex - b.signIndex + 12) % 12, (b.signIndex - a.signIndex + 12) % 12);
      const weight = (prio[a.planetKey] || 10) + (prio[b.planetKey] || 10);

      if (Math.abs(diff - 180) <= 12 || (signDist === 6 && Math.abs(diff - 180) <= 22)) {
        rawBalances.push({ a, b, angle: Math.round(diff), weight });
      } else if (Math.abs(diff - 90) <= 9 && weight <= 12) {
        rawChallenges.push({ a, b, angle: Math.round(diff), weight });
      } else if (weight <= 10 && (diff <= 10 || Math.abs(diff - 60) <= 8 || Math.abs(diff - 120) <= 8)) {
        const elRel = classifyElementPair(a.elementKey, b.elementKey);
        if (elRel !== "different-worlds") {
          rawSamePage.push({ a, b, angle: Math.round(diff), elRel, weight });
        }
      }
    }
  }

  // Merge balances that share the same target planet (e.g. A's Sun+Mercury both balancing B's Moon -> 1 cluster)
  const groupedBalances = [];
  const usedB = new Map();
  const usedA = new Map();
  rawBalances.sort((x, y) => x.weight - y.weight);
  for (const item of rawBalances) {
    if (usedB.has(item.b.planetKey)) {
      const idx = usedB.get(item.b.planetKey);
      groupedBalances[idx].aPlanets.push(`${item.a.planetKey}(${item.a.signName})`);
    } else if (usedA.has(item.a.planetKey)) {
      const idx = usedA.get(item.a.planetKey);
      groupedBalances[idx].bPlanets.push(`${item.b.planetKey}(${item.b.signName})`);
    } else {
      const idx = groupedBalances.length;
      usedA.set(item.a.planetKey, idx);
      usedB.set(item.b.planetKey, idx);
      groupedBalances.push({
        aPlanets: [`${item.a.planetKey}(${item.a.signName})`],
        bPlanets: [`${item.b.planetKey}(${item.b.signName})`],
        angle: item.angle
      });
    }
  }

  rawSamePage.sort((x, y) => x.weight - y.weight);
  rawChallenges.sort((x, y) => x.weight - y.weight);

  return {
    coreLinks,
    groupedBalances: groupedBalances.slice(0, 5),
    samePage: rawSamePage.slice(0, 4).map((x) => `${x.a.planetKey}(${x.a.signName}/${x.a.elementKey}) + ${x.b.planetKey}(${x.b.signName}/${x.b.elementKey}) [${x.elRel}]`),
    challenges: rawChallenges.slice(0, 4).map((x) => `${x.a.planetKey}(${x.a.signName}/${x.a.elementKey}) vs ${x.b.planetKey}(${x.b.signName}/${x.b.elementKey}) [${x.angle}°]`)
  };
}

function buildGenderFallback(reportA, reportB, signals, rel, ar) {
  const nA = reportA.subject.name;
  const nB = reportB.subject.name;
  const fA = reportA.subject.gender === "female";
  const fB = reportB.subject.gender === "female";
  const sunA = reportA.placements.find((p) => p.planetKey === "Sun");
  const moonA = reportA.placements.find((p) => p.planetKey === "Moon");
  const sunB = reportB.placements.find((p) => p.planetKey === "Sun");
  const moonB = reportB.placements.find((p) => p.planetKey === "Moon");
  const elA = ELEMENT_META[sunA?.elementKey || "Air"][ar ? "ar" : "en"];
  const elB = ELEMENT_META[sunB?.elementKey || "Water"][ar ? "ar" : "en"];
  const elMA = ELEMENT_META[moonA?.elementKey || "Air"][ar ? "ar" : "en"];
  const elMB = ELEMENT_META[moonB?.elementKey || "Water"][ar ? "ar" : "en"];

  if (!ar) {
    return {
      coreChemistry: {
        badge: `${elA.role} / ${elMA.role} ⇄ ${elB.role} / ${elMB.role}`,
        headline: `Outer & Inner Chemistry Between ${nA} and ${nB}`,
        summary: `${nA} blends an outer ${elA.role} nature with an inner ${elMA.role} heart, while ${nB} blends an outer ${elB.role} presence with an inner ${elMB.role} world. Looking at both outer and inner sides reveals subtle layers where they understand each other far deeper than first impressions suggest.`
      },
      balanceAndFlow: [
        {
          title: `How ${nA} and ${nB} Naturally Balance Each Other`,
          explanation: `${nA}'s ${elA.role} style brings fresh momentum while ${nB}'s ${elB.role} nature steadies the atmosphere ${rel.ctxEn}.`,
          example: `When a big decision comes up ${rel.ctxEn}, let ${nA} brainstorm options first and invite ${nB} to weigh in on what feels right.`
        },
        {
          title: "Bridging Outer Style & Inner Comfort",
          explanation: `Because each person's private inner side softens the other's outward pace, quiet one-on-one time unlocks their warmest bond.`,
          example: `Set aside 20 distraction-free minutes together each week to talk openly without rushing.`
        },
        {
          title: "Turning Ideas Into Warm Action",
          explanation: `Combining ${nA}'s strengths with ${nB}'s intuition helps both feel heard and appreciated.`,
          example: `Before starting a weekend plan or joint task, ask each other: "What's the one part that would make this enjoyable for you?"`
        }
      ],
      challengesToWatch: [
        {
          title: "Different Natural Interests & Pace",
          explanation: `In certain daily topics, one person may be excited while the other simply isn't drawn to the same hobby — this is completely normal.`,
          example: `If ${nA} gets enthusiastic about a topic ${nB} isn't into, enjoy the curiosity without expecting identical excitement — and share the activities you both love instead.`
        },
        {
          title: "Handling High-Energy Moments Calmly",
          explanation: `When either person feels strongly driven or rushed, stepping in front of them to change their mind right away creates unnecessary friction.`,
          example: `During a tense moment ${rel.ctxEn}, pause, let the initial wave settle, and revisit the conversation calmly an hour later.`
        }
      ],
      keysForA: [
        { title: `Respect ${nA}'s Natural Rhythm`, detail: `${nA} thrives with ${elA.desc}. Give space to express ideas freely.`, example: `Ask ${nA}'s perspective before finalizing plans.` },
        { title: `Support ${nA}'s Inner Comfort`, detail: `Privately, ${nA} recharges through ${elMA.desc}.`, example: `Offer calm reassurance after long, busy days.` },
        { title: `Give Space During Strong Drive`, detail: `Avoid blocking ${nA} when motivated; share suggestions calmly once momentum settles.`, example: `Say "I trust your call—want to compare two quick ideas?"` }
      ],
      keysForB: [
        { title: `Appreciate ${nB}'s Presence`, detail: `${nB} shines through ${elB.desc}. Genuine recognition goes a long way.`, example: `Notice and thank ${nB} specifically for small thoughtful efforts.` },
        { title: `Honor ${nB}'s Inner World`, detail: `Deep down, ${nB} feels safest with ${elMB.desc}.`, example: `Listen fully without rushing to fix everything immediately.` },
        { title: `Keep Communication Warm & Clear`, detail: `Gentle honesty invites ${nB} to open up and share more freely.`, example: `Share your feelings calmly using "I appreciate..." before raising any request.` }
      ],
      mutualGains: [
        { area: "Shared Projects", title: "Complementing Strengths on a Joint Goal", detail: `Combining ${nA}'s ${elA.role} approach with ${nB}'s ${elB.role} perspective builds stronger outcomes together.`, example: `Split roles clearly on a joint project so each handles what feels effortless.` },
        { area: "Caring & Receiving", title: "Letting Each Other Give Freely", detail: `Accepting each other's natural way of caring makes both people noticeably happier.`, example: `When one offers support or a kind gesture, receive it warmly instead of waving it off.` },
        { area: "Problem-Solving", title: "Two Angles, Smarter Choices", detail: `Checking in with each other reveals blind spots neither person sees alone.`, example: `Before any major purchase or commitment, spend 10 minutes hearing each other's gut take.` },
        { area: "Growth & Support", title: "Cheering Each Other On", detail: `Mutual encouragement helps both step into their best version ${rel.ctxEn}.`, example: `Celebrate each other's weekly wins—even small ones.` }
      ],
      giftsFromAToB: [
        { title: `${nA}'s Clarity & Perspective`, detail: `${nA} naturally brings ${elA.desc}, offering ${nB} a refreshing clarity that few others provide.`, example: `Ask ${nA} to help organize complex options whenever ${nB} feels overwhelmed.` },
        { title: `${nA}'s Quiet Inner Warmth`, detail: `Beneath the surface, ${nA} holds ${elMA.desc} that deeply comforts ${nB}.`, example: `Lean on ${nA} during quiet one-on-one moments when you need honest reassurance.` },
        { title: `${nA}'s Steady Initiative`, detail: `${nA} turns ideas into practical forward motion that helps ${nB} bring dreams to life.`, example: `Share a goal with ${nA} and let ${nA} map out the first two concrete steps.` }
      ],
      giftsFromBToA: [
        { title: `${nB}'s Authentic Depth`, detail: `${nB} carries ${elB.desc}, enriching ${nA}'s world in a rare, unforgettable way.`, example: `Invite ${nB}'s gut instinct before big decisions—it catches nuances pure logic misses.` },
        { title: `${nB}'s Inner Spark`, detail: `Inside, ${nB} holds ${elMB.desc} that inspires ${nA} and keeps life vibrant.`, example: `Let ${nB} shape the mood of special weekends or creative plans.` },
        { title: `${nB}'s Loyal Presence`, detail: `${nB} brings rare sincerity and devotion that grounds ${nA} through busy seasons.`, example: `Take a quiet moment with ${nB} after hectic days to recharge together.` }
      ]
    };
  }

  // Arabic gender-aware fallback helpers
  const gA = fA
    ? { is: "تجمع", brings: "تجلب", has: "تمتلك", feels: "تشعر", likes: "تحب", her: "ها", toHer: "لها", withHer: "معها" }
    : { is: "يجمع", brings: "يجلب", has: "يمتلك", feels: "يشعر", likes: "يحب", her: "ه", toHer: "له", withHer: "معه" };
  const gB = fB
    ? { is: "تجمع", brings: "تجلب", has: "تمتلك", feels: "تشعر", likes: "تحب", her: "ها", toHer: "لها", withHer: "معها" }
    : { is: "يجمع", brings: "يجلب", has: "يمتلك", feels: "يشعر", likes: "يحب", her: "ه", toHer: "له", withHer: "معه" };

  return {
    coreChemistry: {
      badge: `${elA.role} / ${elMA.role} ⇄ ${elB.role} / ${elMB.role}`,
      headline: `كيمياء الشخصية الخارجية والداخلية بين ${nA} و${nB}`,
      summary: `${nA} ${gA.is} بين طابع خارجي من ${elA.role} وعالم داخلي من ${elMA.role}، بينما ${nB} ${gB.is} بين حضور خارجي من ${elB.role} وعالم داخلي من ${elMB.role}. قراءة الجانب الخارجي مع الداخلي معاً تكشف نقاط التقاء عميقة تجعل التواصل بينهما أكثر دفئاً وتفهماً ${rel.ctxAr}.`
    },
    balanceAndFlow: [
      {
        title: `تكامل يجمع ${elA.role} مع ${elB.role}`,
        explanation: `${nA} ${gA.brings} نظرة مميزة في ${elA.desc} بينما ${nB} ${gB.brings} توازناً جميلاً عبر ${elB.desc}، ما يجعل كلاً منهما يضيف للآخر ما ينقصه بهدوء ${rel.ctxAr}.`,
        example: `عند التخطيط لأمر مهم ${rel.ctxAr}، ابدآ بسماع أفكار ${nA} أولاً ثم استمعا لإحساس ونظرة ${nB} قبل القرار النهائي.`
      },
      {
        title: "التقاء العالم الداخلي بالحضور الخارجي",
        explanation: `حتى لو بدا أسلوبهما الخارجي مختلفاً أمام الناس، فإن الأوقات الهادئة والخاصة تكشف تفاهماً أعمق وراحة مشتركة حقيقية.`,
        example: `تخصيص جلسة هادئة أسبوعياً للحديث بعيداً عن ضغوط اليوم يقرّب بينهما بشكل ملموس.`
      },
      {
        title: "تقدير أسلوب كل طرف يعزز الانسجام",
        explanation: `عندما يشعر كل شخص أن طبيعته مقبولة بدون محاولة تغييره، تتحول العلاقة إلى مساحة مريحة ومشجعة للطرفين.`,
        example: `قبل أي نشاط مشترك، اسألا بعضكما: "ما الجزء الذي يسعدك أكثر في هذا اليوم؟" لتحقيق توازن يرضي الاثنين.`
      }
    ],
    challengesToWatch: [
      {
        title: "اختلاف طبيعي في بعض الاهتمامات",
        explanation: `في بعض المواضيع اليومية قد يتحمس أحد الطرفين لأمر لا يثير نفس الاهتمام لدى الآخر؛ هذا أمر طبيعي ولا يعني أبداً فتور العلاقة.`,
        example: `إذا تحدّث ${nA} بحماس عن هواية أو فكرة لا تستهوي ${nB}، يكفي التفاعل بلطف دون توقع نفس الحماس، ومشاركة الأنشطة التي تجمع الاثنين معاً.`
      },
      {
        title: "التعامل الهادئ لحظة الحماس أو التوتر",
        explanation: `عندما يندفع أحد الطرفين بقوة لحل مشكلة أو الدفاع عن رأي، فإن الوقوف في وجهه مباشرة يزيد التوتر دون فائدة.`,
        example: `عند اختلاف الرأي ${rel.ctxAr}، اتركا مساحة قصيرة لهدوء الموقف ثم عودا للنقاش بنبرة هادئة تركز على الحل لا على اللوم.`
      }
    ],
    keysForA: [
      { title: `تقدير طبيعة ${nA} ومنح${gA.her} المساحة`, detail: `${nA} ${gA.feels} بالتقدير عند احترام أسلوب${gA.her} في ${elA.desc}.`, example: `استشر ${nA} في القرارات اليومية وأظهر اهتماماً حقيقياً برأي${gA.her}.` },
      { title: `احتواء الجانب الداخلي لدى ${nA}`, detail: `في داخل${gA.her}، يرتاح ${nA} عندما يجد ${elMA.desc}.`, example: `بعد يوم متعب، وفّر ${gA.toHer} جواً هادئاً واستماعاً بدون مقاطعة.` },
      { title: `دعم طموح ${nA} دون ضغط`, detail: `عندما يتحمس ${nA} لخطوة ما، التشجيع الهادئ يعطي نتائج أفضل بكثير من الانتقاد المباشر.`, example: `قل ${gA.toHer}: "أثق بقدرتك، ما رأيك أن ننظر لخيارين سريعين معاً؟"` }
    ],
    keysForB: [
      { title: `إظهار التقدير لـ ${nB} بوضوح`, detail: `${nB} ${gB.feels} بسعادة كبيرة عندما يلمس اهتماماً حقيقياً بـ ${elB.desc}.`, example: `اشكر ${nB} بوضوح على التفاصيل البسيطة التي يبذل${gB.her} من أجلك.` },
      { title: `مراعاة الأمان الداخلي لـ ${nB}`, detail: `في أعماق${gB.her}، يحتاج ${nB} للشعور بـ ${elMB.desc}.`, example: `استمع ${gB.toHer} باهتمام كامل قبل تقديم الحلول السريعة.` },
      { title: `الحوار الدافئ والواضح مع ${nB}`, detail: `الصراحة اللطيفة والهادئة تفتح قلب ${nB} وتجعله أكثر ارتياحاً وقرباً.`, example: `ابدأ أي ملاحظة بكلمة تقدير ثم اطرح طلبك بلطف ووضوح.` }
    ],
    mutualGains: [
      { area: "المشاريع والتعاون", title: `تعاون مثمر بين ${nA} و${nB}`, detail: `دمج أسلوب ${nA} (${elA.role}) مع أسلوب ${nB} (${elB.role}) يفتح باباً لنتائج أقوى في أي هدف مشترك.`, example: `في أي مشروع أو هدف عائلي، قسّما المهام بحيث يتولى كل شخص الجزء الأقرب لطبيعته.` },
      { area: "الاهتمام وتقبّل العطاء", title: "تقبّل دعم الطرف الآخر بامتنان", detail: `عندما يحب أحد الطرفين الاهتمام بالآخر، فإن قبول هذا العطاء بفرح يُسعد المعطي ويقوّي الترابط بينهما.`, example: `حين يبادر أحدهما بخدمة أو هدية بسيطة، عبّر عن سعادتك بها بوضوح بدلاً من الخجل أو الرفض.` },
      { area: "حل المشكلات", title: "زاويتان مختلفتان لقرارات أذكى", detail: `الاستماع لرؤية الطرف الآخر يكشف تفاصيل مهمة لم ينتبه لها الأول بمفرده.`, example: `قبل أي قرار مالي أو مهني كبير، خصصا 10 دقائق لسماع وجهة نظر كل طرف بهدوء.` },
      { area: "الدعم والتوجيه", title: "التشجيع المتبادل لإخراج أفضل نسخة", detail: `تقدير نجاحات بعضكما يرفع الثقة ويجعل العلاقة مصدر طاقة إيجابية يومية.`, example: `احتفلا بالإنجازات الصغيرة خلال الأسبوع برسالة شكر أو جلسة قهوة جميلة.` }
    ],
    giftsFromAToB: [
      { title: `رؤية ${nA} الواضحة وترتيب الأفكار`, detail: `${nA} ${gA.has} قدرة نادرة في ${elA.desc} تمنح ${nB} وضوحاً وطمأنينة لا يجدها بسهولة عند غير${gA.her}.`, example: `عندما تتزاحم الخيارات أمام ${nB}، الاستعانة برؤية ${nA} تختصر الوقت وتكشف الطريق الأوضح.` },
      { title: `الاحتواء الداخلي الصادق لدى ${nA}`, detail: `في داخل ${nA} عمق هادئ في ${elMA.desc} يلبّي حاجة أساسية لدى ${nB} للشعور بالأمان.`, example: `في أوقات الضغط، تكفي جلسة هادئة مع ${nA} لإعادة التوازن إلى يوم ${nB}.` },
      { title: `قدرة ${nA} على تحويل الفكرة إلى خطوة`, detail: `يساعد ${nA} على تحويل تطلعات ${nB} إلى خطوات عملية ملموسة دون تعقيد.`, example: `اطلب من ${nA} رسم أول خطوتين عمليتين لأي هدف يطمح إليه ${nB}.` }
    ],
    giftsFromBToA: [
      { title: `عمق ${nB} وإحساس${gB.her} الصادق`, detail: `${nB} ${gB.has} ميزة نادرة في ${elB.desc} تضيف لحياة ${nA} دفئاً وبصيرة لا توفرها الحسابات وحدها.`, example: `استشارة ${nB} قبل القرارات المهمة تكشف لـ ${nA} زوايا إنسانية دقيقة ومؤثرة.` },
      { title: `الحيوية الداخلية الملهمة لدى ${nB}`, detail: `في داخل ${nB} طاقة مميزة في ${elMB.desc} تجدّد حماس ${nA} وتبعد الرتابة عن يومهما.`, example: `ترك مساحة لـ ${nB} لاقتراح تفاصيل الأوقات الخاصة يملأ يوم ${nA} بهجة وتجدداً.` },
      { title: `الوفاء والدعم الهادئ من ${nB}`, detail: `يمنح ${nB} لـ ${nA} سنداً نفسياً حقيقياً يجعله أكثر ثقة وهدوءاً في مواجهة التحديات.`, example: `مشاركة ${nB} تفاصيل اليوم تمنح ${nA} راحة نفسية وشعوراً صادقاً بالتقدير.` }
    ]
  };
}

/**
 * Builds a compact, 100% deterministic Core Blueprint from both charts so core value & takeaways
 * stay rock-solid consistent across regenerations — while Gemini writes in the warm, poetic,
 * deeply realistic style of the v1 favorite report!
 */
function buildDeterministicCoreBlueprint(reportA, reportB, signals, rel, ar) {
  const nA = reportA.subject.name;
  const nB = reportB.subject.name;
  const get = (r, k) => r.placements.find((p) => p.planetKey === k);
  const sunA = get(reportA, "Sun"), moonA = get(reportA, "Moon"), mercA = get(reportA, "Mercury"), venA = get(reportA, "Venus"), marsA = get(reportA, "Mars"), jupA = get(reportA, "Jupiter"), satA = get(reportA, "Saturn");
  const sunB = get(reportB, "Sun"), moonB = get(reportB, "Moon"), mercB = get(reportB, "Mercury"), venB = get(reportB, "Venus"), marsB = get(reportB, "Mars"), jupB = get(reportB, "Jupiter"), satB = get(reportB, "Saturn");

  const exactCross = signals.coreLinks.filter((l) => l.relation === "EXACT_SAME_SIGN" || l.relation === "COMPLEMENTARY_180_BALANCE" || l.relation.startsWith("NATURAL_FLOW"));
  const coreAnchor = {
    aOuter: `${nA} Outer(Sun)=${sunA?.signName}/${sunA?.elementKey}`,
    aInner: `${nA} Inner(Moon)=${moonA?.signName}/${moonA?.elementKey}`,
    bOuter: `${nB} Outer(Sun)=${sunB?.signName}/${sunB?.elementKey}`,
    bInner: `${nB} Inner(Moon)=${moonB?.signName}/${moonB?.elementKey}`,
    crossResonance: exactCross.map((l) => `${l.pair} (${l.relation})`)
  };

  // Build 5 varied, deeply human Balance & Flow pillars — ALWAYS reserving Pillar #2 for the Inner-Heart / Emotional Containment Bridge!
  const flowAnchors = [];
  // Pillar 1: Dialogue, Mental Spark & Lively Chemistry (Sun/Mercury or top same-page link)
  flowAnchors.push(`Pillar 1 [Lively Dialogue & Mental Spark]: How ${nA}'s ${sunA?.signName}/${mercA?.signName} curiosity sparks immediate warmth & excitement with ${nB}'s ${sunB?.signName}/${moonB?.signName}`);
  // Pillar 2 (ALWAYS LOCKED!): Deep Inner-Heart Containment & Unspoken Emotional Support (Moon A <-> Moon B & Outer/Inner bridge!)
  const crossNote = exactCross.length ? ` (cross-match: ${exactCross[0].pair})` : "";
  flowAnchors.push(`Pillar 2 [Deep Quiet Emotional Containment — MUST feel intimate & real!]: How ${nA}'s inner heart (${moonA?.signName}/${moonA?.elementKey}) creates a safe harbor for ${nB}'s inner emotional intensity (${moonB?.signName}/${moonB?.elementKey})${crossNote}, and how ${nB}'s warmth brings living heart to daily life — describe a tender unspoken micro-moment like returning home exhausted!`);
  // Pillar 3: Top 180° Complementary Balance (or practical/vision complement)
  if (signals.groupedBalances.length) {
    const b0 = signals.groupedBalances[0];
    flowAnchors.push(`Pillar 3 [Complementary 180° Life Balance]: ${nA}[${b0.aPlanets.join("+")}] naturally balances ${nB}[${b0.bPlanets.join("+")}] in real decisions and daily rhythm`);
  } else {
    flowAnchors.push(`Pillar 3 [Practical Planning Meets Inspired Vision]: How ${nA}'s practical clarity and ${nB}'s deep intuition turn plans into something both grounded and soulful`);
  }
  // Pillar 4: Spontaneous Joy, Ease & Authentic Self-Expression (Venus/same-page)
  const sp0 = signals.samePage[0] || `${nA} Venus(${venA?.signName}) + ${nB} Venus(${venB?.signName})`;
  flowAnchors.push(`Pillar 4 [Spontaneous Joy & Natural Ease]: ${sp0} — the effortless humor, lightness, and emotional honesty that fills the room when they relax together`);
  // Pillar 5: Stability vs Renewal Rhythm (2nd 180° balance or Mars/Jupiter/Saturn)
  if (signals.groupedBalances.length > 1) {
    const b1 = signals.groupedBalances[1];
    flowAnchors.push(`Pillar 5 [Balancing Order & Freshness]: ${nA}[${b1.aPlanets.join("+")}] complements ${nB}[${b1.bPlanets.join("+")}] so life stays neither rigid/boring nor chaotic`);
  } else {
    flowAnchors.push(`Pillar 5 [Balancing Stability & Renewal]: Combining ${nA}'s ${marsA?.signName}/${satA?.signName} grounding with ${nB}'s ${marsB?.signName}/${jupB?.signName} freshness so life never feels dull or chaotic`);
  }

  const challengeAnchors = [];
  for (const ch of signals.challenges.slice(0, 2)) {
    challengeAnchors.push(`~90° Pace/Interest Difference: ${ch}`);
  }
  challengeAnchors.push(`Mars Drive Moment (do NOT block or argue head-on when heated): ${nA} Mars(${marsA?.signName}) vs ${nB} Mars(${marsB?.signName})`);

  const keysAAnchors = [
    `Outer mind & expression (${sunA?.signName} / ${mercA?.signName}): ${sunA?.balanced}`,
    `Inner emotional recharge (${moonA?.signName}): ${moonA?.balanced}`,
    `Action & appreciation language (${venA?.signName} / ${marsA?.signName}): ${venA?.houseShort}`
  ];
  const keysBAnchors = [
    `Outer presence & sensitivity (${sunB?.signName} / ${mercB?.signName}): ${sunB?.balanced}`,
    `Inner emotional spark & comfort (${moonB?.signName}): ${moonB?.balanced}`,
    `Action & appreciation language (${venB?.signName} / ${marsB?.signName}): ${venB?.houseShort}`
  ];

  const rareStrengthsAToB = [
    `${nA}'s Sun/Mercury gift (${sunA?.signName}/${mercA?.signName}: ${sunA?.balanced}) -> directly serves ${nB}'s needs (${sunB?.signName}/${moonB?.signName})`,
    `${nA}'s Moon/Venus gift (${moonA?.signName}/${venA?.signName}: ${moonA?.balanced}) -> rare emotional/practical support for ${nB}`,
    `${nA}'s Mars/Jupiter/Saturn gift (${marsA?.signName}/${jupA?.signName}/${satA?.signName}: ${satA?.houseShort || jupA?.houseShort}) -> tangible stability or growth edge ${nB} rarely finds elsewhere`
  ];
  const rareStrengthsBToA = [
    `${nB}'s Sun/Mercury gift (${sunB?.signName}/${mercB?.signName}: ${sunB?.balanced}) -> directly serves ${nA}'s needs (${sunA?.signName}/${moonA?.signName})`,
    `${nB}'s Moon/Venus gift (${moonB?.signName}/${venB?.signName}: ${moonB?.balanced}) -> rare inspiration/warmth for ${nA}`,
    `${nB}'s Mars/Jupiter/Saturn gift (${marsB?.signName}/${jupB?.signName}/${satB?.signName}: ${satB?.houseShort || jupB?.houseShort}) -> unique intuitive or motivating gift ${nA} rarely finds elsewhere`
  ];

  return { coreAnchor, flowAnchors: flowAnchors.slice(0, 5), challengeAnchors: challengeAnchors.slice(0, 3), keysAAnchors, keysBAnchors, rareStrengthsAToB, rareStrengthsBToA };
}

/**
 * Normalizes & guarantees every section is complete (NEVER empty detail, NEVER missing title!).
 */
function normalizeNarrative(raw, fallback) {
  const cleanThree = (arr, fbArr) => {
    const src = Array.isArray(arr) && arr.length ? arr.slice(0, 3) : fbArr;
    return [0, 1, 2].map((i) => {
      const item = src[i] || fbArr[i] || {};
      const fb = fbArr[i] || fbArr[0] || {};
      const detailText = String(item.detail || item.explanation || item.description || item.insight || item.text || "").trim();
      const exampleText = String(item.example || item.action || "").trim();
      return {
        title: String(item.title || item.area || fb.title || "").trim(),
        detail: detailText.length >= 20 ? detailText : (fb.detail || detailText),
        example: exampleText.length >= 10 ? exampleText : (fb.example || exampleText)
      };
    });
  };

  const cleanGains = (arr, fbArr) => {
    const src = Array.isArray(arr) && arr.length ? arr.slice(0, 5) : fbArr;
    return src.map((item, i) => {
      const fb = fbArr[i % fbArr.length] || {};
      const area = String(item.area || fb.area || "").trim();
      const title = String(item.title || area || fb.title || "").trim();
      const detail = String(item.detail || item.explanation || fb.detail || "").trim();
      const example = String(item.example || fb.example || "").trim();
      return { area, title, detail, example };
    });
  };

  return {
    coreChemistry: raw.coreChemistry?.summary ? raw.coreChemistry : fallback.coreChemistry,
    balanceAndFlow: Array.isArray(raw.balanceAndFlow) && raw.balanceAndFlow.length ? raw.balanceAndFlow : fallback.balanceAndFlow,
    challengesToWatch: Array.isArray(raw.challengesToWatch) && raw.challengesToWatch.length ? raw.challengesToWatch : fallback.challengesToWatch,
    keysForA: cleanThree(raw.tipsToWinA || raw.keysForA, fallback.keysForA),
    keysForB: cleanThree(raw.tipsToWinB || raw.keysForB, fallback.keysForB),
    mutualGains: cleanGains(raw.mutualGains, fallback.mutualGains),
    giftsFromAToB: cleanThree(raw.giftsFromAToB, fallback.giftsFromAToB),
    giftsFromBToA: cleanThree(raw.giftsFromBToA, fallback.giftsFromBToA)
  };
}

/**
 * Generates ALL 6 warm, poetic, deeply realistic sections using fast reliable Gemini models!
 * Preserves the intimate beauty of v1 while locking core consistency via the deterministic blueprint + seed.
 */
async function generateFullCompatibilityNarrativeWithGemini({ reportA, reportB, signals, rel, ar, seed }) {
  const fallback = buildGenderFallback(reportA, reportB, signals, rel, ar);
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return { narrative: fallback, aiLive: false, aiError: "GEMINI_API_KEY missing" };

  // Fast, proven models ONLY (zero 48s-240s thinking models!)
  const primaryModel = process.env.SEO_GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const attempts = [
    { model: primaryModel, temp: 0.62, useSeed: true },
    { model: "gemini-flash-lite-latest", temp: 0.62, useSeed: true },
    { model: primaryModel, temp: 0.58, useSeed: false }
  ];

  const nA = reportA.subject.name;
  const nB = reportB.subject.name;
  const gA = reportA.subject.gender === "female" ? (ar ? "أنثى (تحدث عنها دائماً بصيغة المؤنث!)" : "Female (she/her)") : (ar ? "ذكر (تحدث عنه دائماً بصيغة المذكر!)" : "Male (he/him)");
  const gB = reportB.subject.gender === "female" ? (ar ? "أنثى (تحدث عنها دائماً بصيغة المؤنث!)" : "Female (she/her)") : (ar ? "ذكر (تحدث عنه دائماً بصيغة المذكر!)" : "Male (he/him)");

  const bp = buildDeterministicCoreBlueprint(reportA, reportB, signals, rel, ar);

  const prompt = ar
    ? `أنت مستشار شخصيات وعلاقات عربي محترف، دافئ، بليغ، وشديد الواقعية يتبع منهج HotGraphic.
اكتب دليل علاقة فاتناً، طبيعياً، يلمس القلب ويصف واقع الحياة اليومية بدقة مدهشة لنوع العلاقة: "${rel.ar}".

بيانات الطرفين (التزم بصيغة المذكر والمؤنث بدقة 100% في كل كلمة!):
- الشخص الأول: "${nA}" | الجنس: ${gA}
- الشخص الثاني: "${nB}" | الجنس: ${gB}

المرتكزات الثابتة المستخرجة من خريطتيهما (التزم بجوهر هذه المرتكزات ليبقى التحليل ثابتاً ودقيقاً عند كل قراءة، ولكن اكتب بأسلوب إنساني شاعري دافئ خالٍ تماماً من أسماء الكواكب أو الأرقام أو الدرجات، وممنوع وضع كلمات "ترابي/مائي/هوائي/ناري" في عناوين البطاقات!):
1) الكيمياء الرئيسية (الشمس=الخارجي، القمر=الداخلي): ${JSON.stringify(bp.coreAnchor)}
2) محاور التوازن والتناغم الـ 5: ${JSON.stringify(bp.flowAnchors)}
3) محاور التحديات والاختلافات الطبيعية (3 نقاط): ${JSON.stringify(bp.challengeAnchors)}
4) مفاتيح كسب قلب كل طرف:
   - كيف يكسب ${nB} قلب وتقدير ${nA} (tipsToWinA): ${JSON.stringify(bp.keysAAnchors)}
   - كيف يكسب ${nA} قلب وتقدير ${nB} (tipsToWinB): ${JSON.stringify(bp.keysBAnchors)}
5) فرص المكسب المشترك الـ 5: المشاريع والدخل، حل المشكلات والقرارات، التطور الشخصي والدعم، الحوار والإنصات، تقبّل العطاء والاهتمام.
6) نقاط القوة النادرة التي يستفيد منها كل طرف في الآخر (ميزات فريدة لا يجدها بسهولة في غيره!):
   - 3 نقاط قوة نادرة في ${nA} يستفيد منها ${nB} حسب احتياجات ${nB} (giftsFromAToB): ${JSON.stringify(bp.rareStrengthsAToB)}
   - 3 نقاط قوة نادرة في ${nB} يستفيد منها ${nA} حسب احتياجات ${nA} (giftsFromBToA): ${JSON.stringify(bp.rareStrengthsBToA)}

أسلوب الكتابة المطلوب (مهم جداً لجمال التقرير!):
- اجعل العناوين إنسانية جذابة وسلسة (مثل: "جسر الحوار المتبادل والحيوية المستمرة"، "الاحتواء الهادئ والدعم الوجداني"، "بناء مستقبل مالي مستقر ومبدع") — ممنوع العناوين الجافة أو الفلكية!
- **قاعدة ذهبية للقسم الثاني (balanceAndFlow — مهم جداً!):** ممنوع تماماً تكرار القالب الرتيب ("تفكير ${nA} يقابل نظرة ${nB}" أو "أسلوب ${nA} بينما طريقة ${nB}") في كل البطاقات! نوّع أسلوب السرد في كل بطاقة وتحدث عن **التفاعل الحي الذي يحدث بينهما فعلاً** والمشاعر الصامتة واللحظات اليومية الحقيقية (خاصة في البطاقة الثانية: الاحتواء الهادئ والدعم الوجداني العميق عندما يعود أحد الطرفين متعباً فيمنحه الآخر صمتاً دافئاً وأجواء مريحة دون إفراط في الأسئلة!).
- اكتب فقرات مكثفة، أنيقة، حقيقية، وقريبة من القلب مع أمثلة يومية حيّة ومباشرة (العودة من العمل، نقاش الميزانية، لحظة صمت دافئ، مزحة عفوية تنعش البيت، جملة قريبة يقولها أحدهما للآخر، مشروع منزلي أو قرار مهم).
- في القسم الأول (coreChemistry): أبرز فوراً أي تقاطع مدهش بين الشخصية الخارجية لأحدهما والداخلية للآخر.
- في القسم الرابع (tipsToWinA و tipsToWinB): انتبه 100% للاتجاه الصحيح! tipsToWinA تتحدث عن احتياجات ${nA} وكيف يكسب ${nB} قلبه؛ و tipsToWinB تتحدث عن احتياجات ${nB} وكيف يكسب ${nA} قلبه. واكتب detail من جملتين واضحتين + example حيّ.
- في القسم السادس (giftsFromAToB و giftsFromBToA): أبرز في كل نقطة لماذا تُعد هذه الميزة نادرة فعلاً في الشخص الأول وكيف تُشبع حاجة حقيقية ومحددة لدى الطرف الآخر!
- بدون نسب مئوية أو أرقام توافق، وبدون عبارة "هذا التقرير إيجابي 100%"، ولا تنصح بالانفصال أبداً.

أعد النتيجة بصيغة JSON صالحة فقط (تأكد أن كل حقل ممتلئ!):
{
  "coreChemistry": { "badge": "وسم قصير أنيق للعناصر (مثل: تفاعل الهواء والنار والماء)", "headline": "عنوان شاعري جذاب", "summary": "فقرة بليغة من 3-4 جمل تشرح الخارجي والداخلي والتقاطع المدهش بينهما" },
  "balanceAndFlow": [ { "title": "عنوان إنساني أنيق", "explanation": "شرح دافئ وواقعي من جملتين", "example": "مثال يومي حيّ وملموس ${rel.ctxAr}" } ],
  "challengesToWatch": [ { "title": "عنوان هادئ وواضح", "explanation": "شرح بسيط وواقعي ولماذا هو طبيعي", "example": "موقف يومي واقعي + الحل الهادئ الذكي" } ],
  "tipsToWinA": [ { "title": "عنوان لطيف عن ${nA}", "detail": "جملتان دافئتان تشرحان طبيعة ${nA} وكيف يسعده ${nB}", "example": "مثال أو عبارة واقعية يفعلها ${nB} لـ ${nA}" } ],
  "tipsToWinB": [ { "title": "عنوان لطيف عن ${nB}", "detail": "جملتان دافئتان تشرحان طبيعة ${nB} وكيف يسعده ${nA}", "example": "مثال أو عبارة واقعية يفعلها ${nA} لـ ${nB}" } ],
  "mutualGains": [ { "area": "المجال", "title": "عنوان مؤثر", "detail": "شرح عملي وجذاب من جملتين", "example": "مثال واقعي ملموس يوضح التطبيق معاً" } ],
  "giftsFromAToB": [ { "title": "ميزة نادرة في ${nA}", "detail": "شرح لماذا هذه القوة نادرة في ${nA} وكيف تخدم حاجة محددة لدى ${nB}", "example": "موقف عملي يستفيد فيه ${nB} من هذه القوة في ${nA}" } ],
  "giftsFromBToA": [ { "title": "ميزة نادرة في ${nB}", "detail": "شرح لماذا هذه القوة نادرة في ${nB} وكيف تخدم حاجة محددة لدى ${nA}", "example": "موقف عملي يستفيد فيه ${nA} من هذه القوة في ${nB}" } ]
}`
    : `You are a warm, eloquent, deeply perceptive HotGraphic relationship advisor.
Write a captivating, heartfelt, grounded Relationship Guide for "${rel.en}" full of vivid everyday realism.

People (strictly respect each person's gender pronouns in every sentence!):
- Person A: "${nA}" | Gender: ${gA}
- Person B: "${nB}" | Gender: ${gB}

Locked Core Anchors (keep the exact core takeaways consistent across regenerations, written in warm human prose with ZERO planet/degree jargon and NO raw element words like Earth/Water/Air/Fire in card titles!):
1) Core Chemistry (Sun=Outer, Moon=Inner): ${JSON.stringify(bp.coreAnchor)}
2) 5 Balance & Natural Flow Anchors: ${JSON.stringify(bp.flowAnchors)}
3) 3 Challenges / Different-Interests Anchors: ${JSON.stringify(bp.challengeAnchors)}
4) 3+3 Essential Keys:
   - How ${nB} wins ${nA}'s heart & appreciation (tipsToWinA): ${JSON.stringify(bp.keysAAnchors)}
   - How ${nA} wins ${nB}'s heart & appreciation (tipsToWinB): ${JSON.stringify(bp.keysBAnchors)}
5) 5 Mutual-Gain Opportunities: Projects & Income, Balanced Decisions, Personal Growth & Support, Deep Dialogue, Receiving Care & Warmth.
6) Rare Unique Strengths Each Person Brings to the Other (gifts you rarely find in other people!):
   - 3 rare strengths in ${nA} that directly serve ${nB}'s needs (giftsFromAToB): ${JSON.stringify(bp.rareStrengthsAToB)}
   - 3 rare strengths in ${nB} that directly serve ${nA}'s needs (giftsFromBToA): ${JSON.stringify(bp.rareStrengthsBToA)}

Style Rules:
- Keep titles warm, poetic, and purely human; keep explanations concise, crisp, and deeply relatable with vivid daily examples (returning tired from work, budgeting, quiet pauses, spontaneous humor, exact reassuring words, building a small joint project).
- **CRITICAL FOR SECTION 2 (balanceAndFlow):** NEVER repeat the mechanical template "${nA}'s thinking vs ${nB}'s view / ${nA}'s method while ${nB}'s way" across cards! Vary the storytelling structure in every card and focus on the **living emotional chemistry happening BETWEEN them** (especially Card 2: deep quiet emotional containment when one returns home exhausted and the other creates warm calm without over-questioning!).
- Highlight Outer-to-Inner cross-resonance right away in coreChemistry.
- Zero compatibility percentages/scores, do NOT say "this report is 100% positive", never advise breaking up.
- Every field required and non-empty!

Return ONLY valid JSON:
{
  "coreChemistry": { "badge": "Short elegant element blend", "headline": "Poetic engaging headline", "summary": "3-4 flowing sentences covering Sun+Moon and outer/inner links" },
  "balanceAndFlow": [ { "title": "Warm human title", "explanation": "2 crisp heartfelt sentences", "example": "Vivid everyday example ${rel.ctxEn}" } ],
  "challengesToWatch": [ { "title": "Calm clear title", "explanation": "2 reassuring sentences explaining why it's natural", "example": "Specific everyday situation + calm smart handling" } ],
  "tipsToWinA": [ { "title": "Warm title about ${nA}", "detail": "2 warm sentences on ${nA}'s needs and how ${nB} wins ${nA}'s heart", "example": "Concrete gesture or phrase by ${nB} for ${nA}" } ],
  "tipsToWinB": [ { "title": "Warm title about ${nB}", "detail": "2 warm sentences on ${nB}'s needs and how ${nA} wins ${nB}'s heart", "example": "Concrete gesture or phrase by ${nA} for ${nB}" } ],
  "mutualGains": [ { "area": "Category", "title": "Touching title", "detail": "2 practical heartfelt sentences", "example": "Vivid real-life example" } ],
  "giftsFromAToB": [ { "title": "Rare strength in ${nA}", "detail": "Why this trait in ${nA} is uniquely valuable and how it directly fulfills ${nB}'s needs", "example": "Concrete situation where ${nB} benefits from ${nA}'s strength" } ],
  "giftsFromBToA": [ { "title": "Rare strength in ${nB}", "detail": "Why this trait in ${nB} is uniquely valuable and how it directly fulfills ${nA}'s needs", "example": "Concrete situation where ${nA} benefits from ${nB}'s strength" } ]
}`;

  let lastErr = "";
  for (const attempt of attempts) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 45000);
    try {
      const generationConfig = {
        responseMimeType: "application/json",
        temperature: attempt.temp
      };
      if (attempt.useSeed) generationConfig.seed = seed;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(attempt.model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ac.signal,
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig
          })
        }
      );
      const data = await res.json();
      if (!res.ok) {
        lastErr = `${attempt.model} HTTP ${res.status}: ${data.error?.message || "unknown"}`;
        console.warn("[compatibility-ai]", lastErr);
        continue;
      }
      const parts = data.candidates?.[0]?.content?.parts || [];
      const txt = parts.find((p) => !p.thought && typeof p.text === "string")?.text || parts[0]?.text || "";
      const cleaned = txt.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
      const firstBrace = cleaned.indexOf("{");
      const lastBrace = cleaned.lastIndexOf("}");
      const jsonStr = firstBrace !== -1 && lastBrace > firstBrace ? cleaned.slice(firstBrace, lastBrace + 1) : cleaned;
      const parsed = JSON.parse(jsonStr);
      if (parsed.coreChemistry?.summary && Array.isArray(parsed.balanceAndFlow) && Array.isArray(parsed.mutualGains)) {
        return { narrative: normalizeNarrative(parsed, fallback), aiLive: true, aiModel: attempt.model };
      }
      lastErr = `${attempt.model} returned incomplete JSON structure`;
      console.warn("[compatibility-ai]", lastErr);
    } catch (err) {
      lastErr = `${attempt.model} failed: ${err?.message || err}`;
      console.warn("[compatibility-ai]", lastErr);
    } finally {
      clearTimeout(timer);
    }
  }
  return { narrative: fallback, aiLive: false, aiError: lastErr };
}

export async function generateCompatibilityReport(input = {}) {
  const ar = String(input.language || "ar").toLowerCase() !== "en";
  const relKey = REL_LABELS[input.relationship_type] ? input.relationship_type : "general";
  const rel = REL_LABELS[relKey];

  const pA = input.person_a || {
    full_name: input.person_a_name,
    gender: input.person_a_gender || "male",
    birth_date: input.person_a_birth_date,
    birth_city: input.person_a_birth_city || ""
  };
  const pB = input.person_b || {
    full_name: input.person_b_name,
    gender: input.person_b_gender || "female",
    birth_date: input.person_b_birth_date,
    birth_city: input.person_b_birth_city || ""
  };

  if (!String(pA.full_name || "").trim() || !String(pA.birth_date || "").trim()) {
    throw new Error(ar ? "يرجى إدخال اسم وتاريخ ميلاد الشخص الأول." : "Please enter Person A's name and birth date.");
  }
  if (!String(pB.full_name || "").trim() || !String(pB.birth_date || "").trim()) {
    throw new Error(ar ? "يرجى إدخال اسم وتاريخ ميلاد الشخص الثاني." : "Please enter Person B's name and birth date.");
  }

  const cacheKey = [
    "v6",
    ar ? "ar" : "en",
    relKey,
    String(pA.full_name).trim().toLowerCase(),
    pA.gender === "female" ? "f" : "m",
    String(pA.birth_date).trim(),
    String(pA.birth_city || "").trim().toLowerCase(),
    String(pB.full_name).trim().toLowerCase(),
    pB.gender === "female" ? "f" : "m",
    String(pB.birth_date).trim(),
    String(pB.birth_city || "").trim().toLowerCase()
  ].join("|");

  if (!input.skip_cache && COMPAT_CACHE.has(cacheKey)) {
    return {
      ...COMPAT_CACHE.get(cacheKey),
      generatedAt: new Date().toISOString()
    };
  }

  async function buildPersonSnapshot(person) {
    const lang = ar ? "ar" : "en";
    const tz = await resolveCityTimezone(person.birth_city || "");
    const chart = computeNatalChart(person.birth_date, tz);
    return {
      subject: {
        name: String(person.full_name || "").trim(),
        gender: person.gender === "female" ? "female" : "male",
        birthDate: String(person.birth_date || "").trim(),
        birthCity: String(person.birth_city || "").trim()
      },
      placements: chart.placements.map((p) => ({
        planetKey: p.planetKey,
        longitude: p.longitude,
        signIndex: p.sign.index,
        signKey: p.signKey,
        signName: p.sign[lang].name,
        signSymbol: p.signSymbol,
        elementKey: p.sign.elementKey,
        house: p.houseNumber,
        houseShort: p.house?.[lang]?.short || "",
        balanced: p.sign[lang].balanced
      }))
    };
  }

  const [reportA, reportB] = await Promise.all([
    buildPersonSnapshot(pA),
    buildPersonSnapshot(pB)
  ]);

  const signals = extractChartSignals(reportA, reportB);
  const seed = computeSignatureHash(cacheKey);
  const { narrative, aiLive } = await generateFullCompatibilityNarrativeWithGemini({ reportA, reportB, signals, rel, ar, seed });
  const headerSvg = buildDualEmblemSvg(reportA, reportB, ar ? rel.ar : rel.en, ar);

  const sunA = reportA.placements.find((p) => p.planetKey === "Sun");
  const moonA = reportA.placements.find((p) => p.planetKey === "Moon");
  const sunB = reportB.placements.find((p) => p.planetKey === "Sun");
  const moonB = reportB.placements.find((p) => p.planetKey === "Moon");

  const result = {
    type: "compatibility",
    version: 6,
    language: ar ? "ar" : "en",
    relationshipType: relKey,
    relationshipLabel: ar ? rel.ar : rel.en,
    aiLive,
    generatedAt: new Date().toISOString(),
    subject: {
      name: `${reportA.subject.name} ⇄ ${reportB.subject.name}`,
      birthDate: `${reportA.subject.birthDate} / ${reportB.subject.birthDate}`,
      gender: relKey,
      sunSign: `${sunA?.signName || ""} ⇄ ${sunB?.signName || ""}`
    },
    personA: {
      name: reportA.subject.name,
      gender: reportA.subject.gender,
      birthDate: reportA.subject.birthDate,
      birthCity: reportA.subject.birthCity,
      sunSign: sunA?.signName || "",
      moonSign: moonA?.signName || "",
      sunSymbol: sunA?.signSymbol || "",
      element: ELEMENT_META[sunA?.elementKey || "Air"][ar ? "ar" : "en"]
    },
    personB: {
      name: reportB.subject.name,
      gender: reportB.subject.gender,
      birthDate: reportB.subject.birthDate,
      birthCity: reportB.subject.birthCity,
      sunSign: sunB?.signName || "",
      moonSign: moonB?.signName || "",
      sunSymbol: sunB?.signSymbol || "",
      element: ELEMENT_META[sunB?.elementKey || "Water"][ar ? "ar" : "en"]
    },
    headerSvg,
    disclaimer: ar
      ? "ملاحظة: يهدف هذا الدليل لتعميق الفهم المتبادل وتقريب وجهات النظر بدون نسب توافق جامدة، وجميع الأمثلة الواقعية المذكورة هي للتوضيح والإلهام وليست قواعد صارمة."
      : "Note: This guide focuses on deeper mutual understanding without rigid percentage scores; all real-life examples are for illustration and inspiration rather than strict rules.",
    coreChemistry: narrative.coreChemistry,
    balanceAndFlow: narrative.balanceAndFlow,
    challengesToWatch: narrative.challengesToWatch,
    keysForA: narrative.keysForA,
    keysForB: narrative.keysForB,
    mutualGains: narrative.mutualGains,
    giftsFromAToB: narrative.giftsFromAToB,
    giftsFromBToA: narrative.giftsFromBToA,
    suggestedQuestions: ar
      ? [
          `كيف يتحاور ${reportA.subject.name} و${reportB.subject.name} عند اختلاف الرأي بهدوء؟`,
          `ما أفضل طريقة لتقريب القلوب بين ${reportA.subject.name} و${reportB.subject.name}؟`,
          `ما المشروع أو الهدف المشترك الأنسب لهما معاً؟`,
          `كيف يتعاملان بذكاء عندما تختلف اهتماماتهما اليومية؟`
        ]
      : [
          `How can ${reportA.subject.name} and ${reportB.subject.name} handle disagreements calmly?`,
          `What brings out the warmest appreciation between ${reportA.subject.name} and ${reportB.subject.name}?`,
          `What shared goal or project fits them best together?`,
          `How can they stay relaxed when their daily interests differ?`
        ],
    _charts: {
      a: reportA.placements.slice(0, 10).map((p) => ({ planet: p.planetKey, sign: p.signName, house: p.house, element: p.elementKey })),
      b: reportB.placements.slice(0, 10).map((p) => ({ planet: p.planetKey, sign: p.signName, house: p.house, element: p.elementKey }))
    }
  };

  if (aiLive) {
    if (COMPAT_CACHE.size >= COMPAT_CACHE_MAX) {
      COMPAT_CACHE.delete(COMPAT_CACHE.keys().next().value);
    }
    COMPAT_CACHE.set(cacheKey, result);
  }
  return result;
}

export function getInspiringExampleReport(lang = "ar") {
  const ar = lang !== "en";
  return generateCompatibilityReport({
    language: ar ? "ar" : "en",
    relationship_type: "love",
    person_a: {
      full_name: ar ? "طارق (مثال)" : "Tariq (Example)",
      gender: "male",
      birth_date: "1992-05-26",
      birth_city: ar ? "الرياض، السعودية" : "Riyadh, Saudi Arabia"
    },
    person_b: {
      full_name: ar ? "سارة (مثال)" : "Sara (Example)",
      gender: "female",
      birth_date: "1994-03-08",
      birth_city: ar ? "الرياض، السعودية" : "Riyadh, Saudi Arabia"
    }
  });
}
