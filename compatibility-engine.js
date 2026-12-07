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
    ]
  };
}

/**
 * Generates ALL 5 rich, non-repetitive, gender-accurate, example-filled sections using live Gemini!
 */
async function generateFullCompatibilityNarrativeWithGemini({ reportA, reportB, signals, rel, ar }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return { narrative: buildGenderFallback(reportA, reportB, signals, rel, ar), aiLive: false };

  const models = [
    process.env.SEO_GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3.6-flash",
    "gemini-3.7-flash"
  ].filter((v, i, a) => v && a.indexOf(v) === i);

  const nA = reportA.subject.name;
  const nB = reportB.subject.name;
  const gA = reportA.subject.gender === "female" ? (ar ? "أنثى (تحدث عنها دائماً بصيغة المؤنث!)" : "Female (she/her)") : (ar ? "ذكر (تحدث عنه دائماً بصيغة المذكر!)" : "Male (he/him)");
  const gB = reportB.subject.gender === "female" ? (ar ? "أنثى (تحدث عنها دائماً بصيغة المؤنث!)" : "Female (she/her)") : (ar ? "ذكر (تحدث عنه دائماً بصيغة المذكر!)" : "Male (he/him)");

  const summarize = (r) => r.placements.map((p) => `${p.planetKey}:${p.signName}(${p.elementKey},H${p.house})`).join(", ");

  const prompt = ar
    ? `أنت مستشار شخصيات وعلاقات عربي محترف وعميق يتبع منهج HotGraphic.
اكتب تقرير توافق وفهم علاقة مخصصاً، طبيعياً 100%، غير مكرر أبداً، ومليئاً بالأمثلة الواقعية الملموسة لنوع العلاقة: "${rel.ar}".

بيانات الطرفين (التزم بصيغة المذكر والمؤنث بدقة صارمة 100% في كل جملة!):
- الشخص الأول: الاسم "${nA}" | الجنس: ${gA} | الخريطة: ${summarize(reportA)}
- الشخص الثاني: الاسم "${nB}" | الجنس: ${gB} | الخريطة: ${summarize(reportB)}

إشارات فلكية حقيقية محسوبة (استخدمها في التحليل لكن لا تذكر أسماء الكواكب أو الأرقام أو الدرجات في النص النهائي — اكتب بلغة إنسانية دافئة وواضحة!):
- روابط الشخصية الرئيسية (الشمس=الشخصية الخارجية، القمر=الشخصية الداخلية): ${JSON.stringify(signals.coreLinks)}
- مجموعات التوازن التكميلي (180° — مدمجة بالفعل حتى لا تتكرر): ${JSON.stringify(signals.groupedBalances)}
- نقاط الانسجام السهل (الهوائي مع الناري، الترابي مع المائي، أو نفس العنصر): ${JSON.stringify(signals.samePage)}
- نقاط التحدي أو اختلاف الاهتمامات (90°): ${JSON.stringify(signals.challenges)}

قواعد المنهج الصارمة:
1. العناصر: الهوائي = أهل الفكر والحوار، الناري = أهل الطاقة والحماس، الترابي = أهل الأمان والاستقرار، المائي = أهل المشاعر والعمق. (الهوائي والناري على نفس الصفحة؛ الترابي والمائي ينسجمان بطبيعتهما).
2. لا تذكر أي نسب مئوية أو أرقام توافق، ولا تكتب عبارة "هذا التقرير إيجابي 100%"، ولا تنصح بالانفصال أبداً.
3. القسم الأول (coreChemistry): حلّل الشخصية الرئيسية المبنية على **الشمس (الخارجية) + القمر (الداخلية)** معاً! وإذا كان هناك تشابه أو تكامل بين خارجي أحد الطرفين وداخلي الطرف الآخر (مثل شمس الثاني مع قمر الأول أو العكس) اذكره بوضوح في البداية!
4. القسم الثاني (balanceAndFlow): ادمج نقاط التوازن التكميلي + الانسجام السهل في 4 إلى 6 نقاط غنية ومتنوعة تماماً بدون أي تكرار في الأسلوب — اكتب الشرح الإنساني والعملي أولاً ثم اختر لكل نقطة عنواناً مميزاً وفريداً، وأرفق **مثالاً واقعياً** (${rel.ctxAr}) في كل نقطة!
5. القسم الثالث (challengesToWatch): 3 إلى 4 نقاط بعنوان "نقاط تستحق الانتباه والتحديات البسيطة" (قد تكون تحدياً بسيطاً أو مجرد اختلاف اهتمامات طبيعي مثل شخص يحب نشاطاً والآخر لا يهتم به). اشرح السبب بهدوء ولماذا هو طبيعي، وأعطِ **مثالاً واقعياً لموقف محدد + كيف يتعاملان معه** (${rel.ctxAr}). إذا كان هناك اندفاع قوي (مريخ) نبّه الطرف الآخر ألا يقف في وجهه أو يحاول تغييره لحظتها.
6. القسم الرابع (tipsToWinA و tipsToWinB — انتبه للاتجاه بدقة 100%!):
   - tipsToWinA: 3 نقاط تشرح كيف يكسب ${nB} قلب وتقدير ${nA} (تتحدث عن احتياجات ${nA} وطبيعة ${nA} وما يسعد ${nA}، وتخاطب ${nB} أو تصف ما يفعله ${nB} لإسعاد ${nA}).
   - tipsToWinB: 3 نقاط تشرح كيف يكسب ${nA} قلب وتقدير ${nB} (تتحدث عن احتياجات ${nB} وطبيعة ${nB} وما يسعد ${nB}، وتخاطب ${nA} أو تصف ما يفعله ${nA} لإسعاد ${nB}).
7. القسم الخامس (mutualGains): 5 فرص "مكسب مشترك" مؤثرة وملهمة (مشاريع/دخل، تقبّل العطاء والاهتمام، حل المشكلات، الدعم والتوجيه، الحوار والإنصات) ومع **مثال واقعي جذاب** داخل كل فرصة!
8. القسم السادس (famousInspiration): اذكر 1 إلى 2 ثنائي حقيقي مشهور عالمياً أو عربياً (أزواج أو شركاء نجاح أو شخصيات عامة معروفة فعلاً) يحملون نفس برجي الشمس أو نفس كيمياء العناصر ليكون ملهماً للطرفين، مع سطرين عن سر نجاحهم معاً.

أعد النتيجة بصيغة JSON صالحة تماماً فقط:
{
  "coreChemistry": { "badge": "وسم مختصر للعناصر", "headline": "عنوان جذاب", "summary": "فقرة غنية من 3-4 جمل تشرح الشمس+القمر والربط بين الخارجي والداخلي للطرفين" },
  "balanceAndFlow": [ { "title": "عنوان فريد مشتق من الشرح", "explanation": "شرح إنساني عملي بدون تكرار", "example": "مثال واقعي ملموس ${rel.ctxAr}" } ],
  "challengesToWatch": [ { "title": "عنوان واضح ومطمئن", "explanation": "شرح السبب ولماذا هو طبيعي وكيف يقلل التوتر", "example": "موقف واقعي محدد + طريقة التعامل الذكية معه" } ],
  "tipsToWinA": [ { "title": "عنوان طبيعي عن ${nA}", "detail": "كيف يسعد ${nB} قلب ${nA} (بصيغة الجنس الصحيحة لـ ${nA})", "example": "مثال واقعي مختصر يفعله ${nB} لـ ${nA}" } ],
  "tipsToWinB": [ { "title": "عنوان طبيعي عن ${nB}", "detail": "كيف يسعد ${nA} قلب ${nB} (بصيغة الجنس الصحيحة لـ ${nB})", "example": "مثال واقعي مختصر يفعله ${nA} لـ ${nB}" } ],
  "mutualGains": [ { "area": "المجال", "title": "عنوان مؤثر", "detail": "شرح مؤثر وعملي", "example": "مثال واقعي ملموس يوضح كيف يطبقان الفرصة" } ],
  "famousInspiration": [ { "names": "أسماء الثنائي المشهور", "signs": "الأبراج / الطابع", "lesson": "سر نجاحهم وإلهامهم في سطرين" } ]
}`
    : `You are a warm, perceptive HotGraphic character & relationship advisor.
Write a deeply tailored, natural, zero-repetition Relationship Guide for "${rel.en}" filled with concrete real-life examples.

People (strictly respect each person's exact gender pronouns in every sentence!):
- Person A: "${nA}" | Gender: ${gA} | Chart: ${summarize(reportA)}
- Person B: "${nB}" | Gender: ${gB} | Chart: ${summarize(reportB)}

Computed chart signals (use to ground your writing, but keep planet/degree jargon OUT of the human-facing text!):
- Core Sun (Outer) + Moon (Inner) links: ${JSON.stringify(signals.coreLinks)}
- Grouped 180° Complementary Balances: ${JSON.stringify(signals.groupedBalances)}
- Natural Flow (Air<->Fire / Earth<->Water / Same Element): ${JSON.stringify(signals.samePage)}
- Challenges / Different Interests (~90°): ${JSON.stringify(signals.challenges)}

Rules:
1. Elements: Air = Thinkers, Fire = Energy, Earth = Security, Water = Feelings. (Air+Fire click naturally; Earth+Water feel comfortable naturally).
2. Zero compatibility scores/percentages, do NOT say "this report is 100% positive", never advise breaking up.
3. coreChemistry: Analyze BOTH Sun (Outer) + Moon (Inner) together! Explicitly highlight any cross-core resonance (e.g., Person B's Outer side matching Person A's Inner heart, or vice versa).
4. balanceAndFlow: Merge balancing + natural flow into 4-6 distinct, non-repetitive insights (write the explanation first, then a unique title for each) + a concrete real-life example (${rel.ctxEn}) for each.
5. challengesToWatch: 3-4 gentle, realistic points (either a mild challenge or natural difference in interests) — each with a real-life situation example + exact "how to handle it".
6. tipsToWinA & tipsToWinB (strict direction!):
   - tipsToWinA: 3 keys explaining how ${nB} can win ${nA}'s heart and appreciation (focused on ${nA}'s needs and what ${nB} should do for ${nA}).
   - tipsToWinB: 3 keys explaining how ${nA} can win ${nB}'s heart and appreciation (focused on ${nB}'s needs and what ${nA} should do for ${nB}).
7. mutualGains: 5 heartfelt, inspiring mutual-gain opportunities (projects/income, receiving care, communication, problem-solving, coaching/supporting) — EACH with a concrete real-life example!
8. famousInspiration: 1-2 well-known real-life famous couples, icons, or creative duos who share this Sun-sign or element dynamic, with 1-2 inspiring sentences about why they click.

Return ONLY valid JSON:
{
  "coreChemistry": { "badge": "Short element badge", "headline": "Engaging headline", "summary": "3-4 rich sentences covering Sun+Moon and outer/inner links" },
  "balanceAndFlow": [ { "title": "Unique title", "explanation": "Fresh human explanation", "example": "Concrete real-life example" } ],
  "challengesToWatch": [ { "title": "Clear gentle title", "explanation": "Why it happens naturally and how to handle it", "example": "Specific situation + smart response" } ],
  "tipsToWinA": [ { "title": "Natural title about ${nA}", "detail": "How ${nB} wins ${nA}'s appreciation", "example": "Short concrete gesture by ${nB} for ${nA}" } ],
  "tipsToWinB": [ { "title": "Natural title about ${nB}", "detail": "How ${nA} wins ${nB}'s appreciation", "example": "Short concrete gesture by ${nA} for ${nB}" } ],
  "mutualGains": [ { "area": "Category", "title": "Touching title", "detail": "Practical heartfelt detail", "example": "Vivid real-life example" } ],
  "famousInspiration": [ { "names": "Famous Duo Names", "signs": "Their signs / vibe", "lesson": "1-2 inspiring sentences" } ]
}`;

  for (const model of models) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 32000);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ac.signal,
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.72 }
          })
        }
      );
      const data = await res.json();
      if (!res.ok) continue;
      const parts = data.candidates?.[0]?.content?.parts || [];
      const txt = parts.find((p) => !p.thought && typeof p.text === "string")?.text || parts[0]?.text || "";
      const parsed = JSON.parse(txt.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim());
      if (parsed.coreChemistry?.summary && Array.isArray(parsed.balanceAndFlow) && Array.isArray(parsed.mutualGains)) {
        return { narrative: parsed, aiLive: true };
      }
    } catch {
      // try next fast model
    } finally {
      clearTimeout(timer);
    }
  }
  return { narrative: buildGenderFallback(reportA, reportB, signals, rel, ar), aiLive: false };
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
        balanced: p.sign[lang].balanced
      }))
    };
  }

  const [reportA, reportB] = await Promise.all([
    buildPersonSnapshot(pA),
    buildPersonSnapshot(pB)
  ]);

  const signals = extractChartSignals(reportA, reportB);
  const { narrative, aiLive } = await generateFullCompatibilityNarrativeWithGemini({ reportA, reportB, signals, rel, ar });
  const headerSvg = buildDualEmblemSvg(reportA, reportB, ar ? rel.ar : rel.en, ar);

  const sunA = reportA.placements.find((p) => p.planetKey === "Sun");
  const moonA = reportA.placements.find((p) => p.planetKey === "Moon");
  const sunB = reportB.placements.find((p) => p.planetKey === "Sun");
  const moonB = reportB.placements.find((p) => p.planetKey === "Moon");

  return {
    type: "compatibility",
    version: 2,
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
    balanceAndFlow: Array.isArray(narrative.balanceAndFlow) ? narrative.balanceAndFlow : [],
    challengesToWatch: Array.isArray(narrative.challengesToWatch) ? narrative.challengesToWatch : [],
    keysForA: Array.isArray(narrative.tipsToWinA || narrative.keysForA) ? (narrative.tipsToWinA || narrative.keysForA).slice(0, 3) : [],
    keysForB: Array.isArray(narrative.tipsToWinB || narrative.keysForB) ? (narrative.tipsToWinB || narrative.keysForB).slice(0, 3) : [],
    mutualGains: Array.isArray(narrative.mutualGains) ? narrative.mutualGains.slice(0, 6) : [],
    famousInspiration: Array.isArray(narrative.famousInspiration) ? narrative.famousInspiration.slice(0, 2) : [],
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
