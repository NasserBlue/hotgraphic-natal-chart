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
  love: {
    en: "Marriage & Romantic Partnership",
    ar: "الزواج والعلاقة العاطفية",
    ctxAr: "في الحياة الزوجية والعاطفية (البيت، المودة، القرارات المشتركة، التخطيط للمستقبل)",
    ctxEn: "in romantic & married life (home life, affection, joint decisions, future plans)",
    gainsAr: "اختر 5 فرص مكسب مشترك حقيقية تناسب خريطتيهما في الزواج (مثل: الأهداف المالية أو المشاريع، تبادل العطاء والاهتمام، القرارات الأسرية، التطور الشخصي، أو الحوار الصادق).",
    gainsEn: "Choose 5 authentic mutual-gain opportunities tailored to their charts in marriage/romance (e.g., shared goals/finances, receiving care, family decisions, mutual growth, honest dialogue)."
  },
  family: {
    en: "Family Bond",
    ar: "العلاقة العائلية",
    ctxAr: "في العلاقة العائلية (الاجتماعات الأسرية، المساندة في القرارات العائلية، احترام الخصوصية والحدود، تبادل النصيحة والمودة العائلية)",
    ctxEn: "in family life (family gatherings, backing each other in family decisions, personal boundaries, sharing advice & family warmth)",
    gainsAr: "اختر 5 فرص مكسب مشترك عائلية حقيقية تناسب خريطتيهما (مثل: تماسك الأسرة وتخفيف التوتر، تبادل الحكمة والمشورة، تنظيم المسؤوليات والمناسبات العائلية، تشجيع نجاح كل فرد، أو السند النفسي وقت الأزمات — بدون تكرار أفكار الزواج!).",
    gainsEn: "Choose 5 authentic family-specific mutual gains tailored to their charts (e.g., family harmony, sharing wisdom & advice, organizing family responsibilities, cheering personal milestones, reliable emotional backing — NOT romantic clichés!)."
  },
  friendship: {
    en: "Friendship",
    ar: "الصداقة",
    ctxAr: "في الصداقة (الطلعات والهوايات، الفضفضة الصادقة، السفر والأنشطة، تبادل النصيحة، والوقوف معاً في الأوقات الصعبة)",
    ctxEn: "in friendship (hanging out, hobbies, road trips, honest venting, practical advice, showing up in tough moments)",
    gainsAr: "اختر 5 فرص مكسب مشترك للصداقة تناسب خريطتيهما (مثل: تجارب وهوايات جديدة، العصف الذهني وحل المشكلات، توسيع دائرة العلاقات، الوفاء والمساندة المعنوية، أو تحفيز الطموح الشخصي).",
    gainsEn: "Choose 5 authentic friendship mutual gains tailored to their charts (e.g., new hobbies & adventures, honest brainstorming, expanding opportunities, loyal moral support, motivating personal goals)."
  },
  work: {
    en: "Work & Business Partnership",
    ar: "العمل والشراكة المهنية",
    ctxAr: "في العمل والشراكة المهنية (الاجتماعات، توزيع المهام، ضغط المواعيد، التفاوض مع العملاء، وحل مشكلات العمل)",
    ctxEn: "at work & in business (meetings, delegating roles, deadlines, client pitches, solving operational challenges)",
    gainsAr: "اختر 5 فرص مكسب مهني وتجاري تناسب خريطتيهما (مثل: توزيع القيادة والتنفيذ، تطوير المنتجات أو الأفكار، كسب العملاء والتواصل، اتخاذ قرارات تجارية أذكى، أو إدارة ضغط المشاريع بنجاح).",
    gainsEn: "Choose 5 authentic work/business mutual gains tailored to their charts (e.g., splitting strategy vs execution, product innovation, client communication, smarter business decisions, calm crisis handling)."
  },
  general: {
    en: "General Understanding",
    ar: "فهم عام للعلاقة",
    ctxAr: "في التعامل اليومي والمواقف الاجتماعية المشتركة",
    ctxEn: "in everyday interactions and shared social settings",
    gainsAr: "اختر 5 فرص مكسب مشترك عملية تناسب خريطتيهما في الحياة اليومية والتعاون وتبادل الخبرات.",
    gainsEn: "Choose 5 practical mutual-gain opportunities tailored to their charts in everyday life and collaboration."
  }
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

  const xA = ar ? 605 : 155;
  const xB = ar ? 155 : 605;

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

  <!-- Person A (Right in Arabic RTL, Left in English LTR — matches form!) -->
  <circle cx="${xA}" cy="102" r="44" fill="#2c2a38" stroke="#F24F26" stroke-width="3"/>
  <text x="${xA}" y="100" text-anchor="middle" fill="#FFFFFF" font-size="28">${sunA?.signSymbol || "✦"}</text>
  <text x="${xA}" y="124" text-anchor="middle" fill="#F24F26" font-size="12" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">${sunA?.signName || ""}</text>
  <text x="${xA}" y="166" text-anchor="middle" fill="#FFFFFF" font-size="13.5" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">${nameA}</text>
  <text x="${xA}" y="185" text-anchor="middle" fill="#D1D1D1" font-size="11" font-family="Tajawal, Segoe UI, sans-serif">${subA}</text>

  <!-- Center Bridge -->
  <line x1="215" y1="102" x2="545" y2="102" stroke="#F24F26" stroke-width="2" stroke-dasharray="6,6" opacity="0.8"/>
  <circle cx="380" cy="102" r="28" fill="#F24F26"/>
  <text x="380" y="110" text-anchor="middle" fill="#FFFFFF" font-size="22" font-weight="800">⇄</text>
  <text x="380" y="152" text-anchor="middle" fill="#D1D1D1" font-size="12" font-family="Tajawal, Segoe UI, sans-serif">${ar ? "تفهّم · توازن · مكاسب مشتركة" : "Understanding · Balance · Mutual Gain"}</text>

  <!-- Person B (Left in Arabic RTL, Right in English LTR — matches form!) -->
  <circle cx="${xB}" cy="102" r="44" fill="#2c2a38" stroke="#F24F26" stroke-width="3"/>
  <text x="${xB}" y="100" text-anchor="middle" fill="#FFFFFF" font-size="28">${sunB?.signSymbol || "✦"}</text>
  <text x="${xB}" y="124" text-anchor="middle" fill="#F24F26" font-size="12" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">${sunB?.signName || ""}</text>
  <text x="${xB}" y="166" text-anchor="middle" fill="#FFFFFF" font-size="13.5" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">${nameB}</text>
  <text x="${xB}" y="185" text-anchor="middle" fill="#D1D1D1" font-size="11" font-family="Tajawal, Segoe UI, sans-serif">${subB}</text>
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
      ],
      avoidByAForB: [
        { title: `Avoid dismissing ${nB}'s emotional cues with quick logic`, detail: `When ${nA} rushes to solve or debate before acknowledging how ${nB} feels, ${nB} can pull away emotionally.`, instead: `Acknowledge ${nB}'s feeling in one clear sentence first, then talk through practical steps.` },
        { title: `Avoid pushing major changes without checking in with ${nB}`, detail: `Moving too fast on decisions makes ${nB} feel unheard and unsettled.`, instead: `Give ${nB} a calm heads-up before committing so both feel included.` }
      ],
      avoidByBForA: [
        { title: `Avoid silent withdrawal without explaining what's wrong`, detail: `When ${nB} goes quiet and expects ${nA} to guess, ${nA} gets confused or anxious rather than closer.`, instead: `Say simply: "I need an hour to calm down, then let's talk openly."` },
        { title: `Avoid restricting ${nA}'s space to think or explore`, detail: `Pressuring ${nA} for instant answers or criticizing natural curiosity creates distance.`, instead: `Give ${nA} breathing room to process and share ideas freely.` }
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
    ],
    avoidByAForB: [
      { title: `تجنّب الرد المنطقي الجاف لحظة انزعاج ${nB}`, detail: `قد يميل ${nA} بطبعه للحل السريع أو النقاش العقلي، لكن ذلك يُشعر ${nB} بعدم الاهتمام بمشاعر${gB.her} ويدفع${gB.her} للانسحاب تدريجياً.`, instead: `ابدأ بجملة طمأنة وتفهّم لمشاعر ${nB} أولاً، ثم ناقش الحلول العملية بهدوء.` },
      { title: `تجنّب التسرّع في القرارات دون إشراك ${nB}`, detail: `اتخاذ خطوات مفاجئة بدون تمهيد يربك ${nB} ويضعف إحساس${gB.her} بالأمان والتقدير.`, instead: `شارك ${nB} الفكرة مسبقاً واسمع رأي${gB.her} قبل التنفيذ حتى يشعر بالشراكة الحقيقية.` }
    ],
    avoidByBForA: [
      { title: `تجنّب الصمت الغامض وتوقّع أن يخمن ${nA} السبب`, detail: `الانسحاب بصمت دون توضيح يربك ${nA} ويجعله يبتعد بدلاً من الاقتراب وإصلاح الموقف.`, instead: `عبّر بوضوح هادئ مثل: "أحتاج ساعة لأهدأ ثم نتحدث بصراحة عمّا ضايقني".` },
      { title: `تجنّب الضغط على ${nA} أو تقييد مساحت${gA.her} الشخصية`, detail: `الإلحاح الفوري على قرار أو نقد حماس ${nA} المستمر يخلق نفوراً وتوتراً غير ضروري.`, instead: `امنح ${nA} وقتاً مريحاً للتفكير وعبّر عن طلبك بلطف ووضوح دون لوم.` }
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

  // Build 4-5 chart-driven Balance & Flow signals purely from THESE TWO SPECIFIC CHARTS (zero generic scenarios!)
  const flowAnchors = [];
  for (const b of signals.groupedBalances.slice(0, 3)) {
    flowAnchors.push(`180° Complementary Balance: ${nA}[${b.aPlanets.join("+")}] balances ${nB}[${b.bPlanets.join("+")}] — explain how these exact real traits complete each other in ${rel.en}`);
  }
  if (exactCross.length) {
    const c = exactCross[0];
    const hasWaterMoonOrSun = [sunA, moonA, sunB, moonB].some((p) => p?.elementKey === "Water");
    const extraHint = hasWaterMoonOrSun
      ? " (subtle unspoken emotional intuition — sensing each other's mood calmly without over-questioning)"
      : " (natural core alignment between one person's outward style and the other's inner world)";
    flowAnchors.push(`Core Outer-Inner Bridge: ${c.pair} [${c.relation}]${extraHint}`);
  }
  for (const sp of signals.samePage.slice(0, 2)) {
    if (flowAnchors.length < 5) flowAnchors.push(`Natural Same-Page Element Flow: ${sp}`);
  }
  if (flowAnchors.length < 4) {
    flowAnchors.push(`Communication & Perspective Synergy: ${nA} Mercury(${mercA?.signName}: ${mercA?.balanced}) + ${nB} Mercury(${mercB?.signName}: ${mercB?.balanced})`);
  }
  if (flowAnchors.length < 5) {
    flowAnchors.push(`Appreciation & Enjoyment Synergy: ${nA} Venus(${venA?.signName}: ${venA?.houseShort}) + ${nB} Venus(${venB?.signName}: ${venB?.houseShort})`);
  }

  const challengeAnchors = [];
  const aThinker = ["Air", "Earth"].includes(sunA?.elementKey);
  const bThinker = ["Air", "Earth"].includes(sunB?.elementKey);
  const aWater = sunA?.elementKey === "Water" || moonA?.elementKey === "Water";
  const bWater = sunB?.elementKey === "Water" || moonB?.elementKey === "Water";
  if ((aThinker && bWater && !aWater) || (bThinker && aWater && !bWater) || (aThinker && sunB?.elementKey === "Water") || (bThinker && sunA?.elementKey === "Water")) {
    const logicP = aThinker ? nA : nB;
    const feelP = aThinker ? nB : nA;
    challengeAnchors.push(`Logic Solutions vs Emotional Warmth First: ${logicP}(${(aThinker ? sunA : sunB)?.signName}) may jump straight to logical/practical fixes while ${feelP}(${(aThinker ? sunB : sunA)?.signName}) needs emotional reassurance FIRST.`);
  }
  for (const ch of signals.challenges.slice(0, 2)) {
    if (challengeAnchors.length < 2) challengeAnchors.push(`~90° Natural Difference in Interests or Pace: ${ch}`);
  }
  challengeAnchors.push(`Mars Action/Stress Style (never block or force-change in the heat of the moment): ${nA} Mars(${marsA?.signName}/${marsA?.elementKey}) vs ${nB} Mars(${marsB?.signName}/${marsB?.elementKey})`);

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

  const avoidAToBAnchors = [
    `${nA}'s natural over-tendencies: Sun(${sunA?.over}) | Mars(${marsA?.over}) | Mercury(${mercA?.over})`,
    `What deeply hurts or pushes away ${nB}: ${(sunB?.donts || []).slice(0, 2).join(" ; ")} | Inner Moon(${moonB?.signName}): ${(moonB?.donts || []).slice(0, 1).join("")}`
  ];
  const avoidBToAAnchors = [
    `${nB}'s natural over-tendencies: Sun(${sunB?.over}) | Mars(${marsB?.over}) | Mercury(${mercB?.over})`,
    `What deeply hurts or pushes away ${nA}: ${(sunA?.donts || []).slice(0, 2).join(" ; ")} | Inner Moon(${moonA?.signName}): ${(moonA?.donts || []).slice(0, 1).join("")}`
  ];

  return { coreAnchor, flowAnchors: flowAnchors.slice(0, 5), challengeAnchors: challengeAnchors.slice(0, 3), keysAAnchors, keysBAnchors, rareStrengthsAToB, rareStrengthsBToA, avoidAToBAnchors, avoidBToAAnchors };
}

/**
 * Normalizes & guarantees every section is complete (NEVER empty detail, NEVER missing title!).
 */
function normalizeNarrative(raw, fallback) {
  const cleanFlexible = (arr, fbArr, maxLen = 3, minLen = 2) => {
    const src = Array.isArray(arr) && arr.length >= minLen ? arr.slice(0, maxLen) : fbArr;
    return src.map((item, i) => {
      const fb = fbArr[i % fbArr.length] || {};
      const detailText = String(item.detail || item.explanation || item.description || item.insight || item.text || "").trim();
      const rawExample = String(item.instead || item.example || item.action || "").trim();
      const exampleText = rawExample.replace(/^(?:البديل العملي|البديل الأذكى)\s*(?:هو\s*)?[:：]?\s*/i, "").trim();
      return {
        title: String(item.title || item.area || fb.title || "").trim(),
        detail: detailText.length >= 20 ? detailText : (fb.detail || detailText),
        example: exampleText.length >= 10 ? exampleText : (fb.example || fb.instead || exampleText),
        instead: exampleText.length >= 10 ? exampleText : (fb.instead || fb.example || exampleText)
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
    keysForA: cleanFlexible(raw.tipsToWinA || raw.keysForA, fallback.keysForA, 3, 3),
    keysForB: cleanFlexible(raw.tipsToWinB || raw.keysForB, fallback.keysForB, 3, 3),
    mutualGains: cleanGains(raw.mutualGains, fallback.mutualGains),
    giftsFromAToB: cleanFlexible(raw.giftsFromAToB, fallback.giftsFromAToB, 3, 3),
    giftsFromBToA: cleanFlexible(raw.giftsFromBToA, fallback.giftsFromBToA, 3, 3),
    avoidByAForB: cleanFlexible(raw.avoidByAForB, fallback.avoidByAForB, 3, 2),
    avoidByBForA: cleanFlexible(raw.avoidByBForA, fallback.avoidByBForA, 3, 2)
  };
}

/**
 * Generates ALL 7 practical, deeply perceptive sections using fast reliable Gemini models!
 * Zero flowery romantic clichés — pure psychological clarity, real-life understanding, and consistent core truths.
 */
async function generateFullCompatibilityNarrativeWithGemini({ reportA, reportB, signals, rel, ar, seed }) {
  const fallback = buildGenderFallback(reportA, reportB, signals, rel, ar);
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return { narrative: fallback, aiLive: false, aiError: "GEMINI_API_KEY missing" };

  // Fast, proven models ONLY (zero 48s-240s thinking models!)
  const primaryModel = process.env.SEO_GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const attempts = [
    { model: primaryModel, temp: 0.65, useSeed: true },
    { model: "gemini-flash-lite-latest", temp: 0.65, useSeed: true },
    { model: primaryModel, temp: 0.6, useSeed: false }
  ];

  const nA = reportA.subject.name;
  const nB = reportB.subject.name;
  const gA = reportA.subject.gender === "female" ? (ar ? "أنثى (تحدث عنها دائماً بصيغة المؤنث!)" : "Female (she/her)") : (ar ? "ذكر (تحدث عنه دائماً بصيغة المذكر!)" : "Male (he/him)");
  const gB = reportB.subject.gender === "female" ? (ar ? "أنثى (تحدث عنها دائماً بصيغة المؤنث!)" : "Female (she/her)") : (ar ? "ذكر (تحدث عنه دائماً بصيغة المذكر!)" : "Male (he/him)");

  const bp = buildDeterministicCoreBlueprint(reportA, reportB, signals, rel, ar);

  const prompt = ar
    ? `أنت خبير نفسي ومستشار شخصيات وعلاقات عربي عملي، مباشر، وعميق الفهم يتبع منهج HotGraphic.
مهمتك: تقديم شرح عملي واقعي ومقنع يجعل القارئ يفهم شخصية الطرف الآخر فعلاً في "${rel.ar}" — وليس كتابة قصة رومانسية أو إنشاء أدبي!

بيانات الطرفين (التزم بصيغة المذكر والمؤنث بدقة 100% في كل كلمة!):
- الشخص الأول: "${nA}" | الجنس: ${gA}
- الشخص الثاني: "${nB}" | الجنس: ${gB}

المرتكزات الثابتة المستخرجة من خريطتيهما (التزم بجوهر هذه المرتكزات ليبقى التحليل ثابتاً ودقيقاً، واكتب بلغة إنسانية عملية واضحة بدون ذكر أسماء الكواكب أو الأرقام أو الدرجات، وبدون وضع كلمات "ترابي/مائي/هوائي/ناري" في عناوين البطاقات!):
1) الكيمياء الرئيسية (الشمس=الخارجي، القمر=الداخلي): ${JSON.stringify(bp.coreAnchor)}
2) محاور التوازن والتناغم الـ 5: ${JSON.stringify(bp.flowAnchors)}
3) محاور التحديات والاختلافات الطبيعية (3 نقاط): ${JSON.stringify(bp.challengeAnchors)}
4) مفاتيح كسب قلب وتقدير كل طرف:
   - كيف يكسب ${nB} قلب وتقدير ${nA} (tipsToWinA): ${JSON.stringify(bp.keysAAnchors)}
   - كيف يكسب ${nA} قلب وتقدير ${nB} (tipsToWinB): ${JSON.stringify(bp.keysBAnchors)}
5) فرص المكسب المشترك الـ 5 (مخصصة 100% لنوع العلاقة "${rel.ar}"!): ${rel.gainsAr}
6) نقاط القوة النادرة (3 نقاط بالضبط لكل طرف! — ميزات فريدة لا يجدها بسهولة في غيره):
   - 3 نقاط قوة نادرة في ${nA} تخدم احتياجات ${nB} (giftsFromAToB — يجب أن تكون 3 عناصر بالضبط!): ${JSON.stringify(bp.rareStrengthsAToB)}
   - 3 نقاط قوة نادرة في ${nB} تخدم احتياجات ${nA} (giftsFromBToA — يجب أن تكون 3 عناصر بالضبط!): ${JSON.stringify(bp.rareStrengthsBToA)}
7) إرشادات وقائية لما يتجنّبه كل طرف ليحافظ على الآخر (2 إلى 3 نقاط فقط حسب الأهمية بدون حشو!):
   - إرشادات لـ ${nA} للحفاظ على ${nB} (avoidByAForB): ${JSON.stringify(bp.avoidAToBAnchors)}
   - إرشادات لـ ${nB} للحفاظ على ${nA} (avoidByBForA): ${JSON.stringify(bp.avoidBToAAnchors)}

قواعد الأسلوب الصارمة (مهم جداً!):
- **التخصيص الكامل لنوع العلاقة والشخصيتين:** كل موقف ومثال في التقرير يجب أن ينبع حصراً من طبيعة خريطة "${nA}" وخريطة "${nB}" وسياق **"${rel.ar}"** (${rel.ctxAr})! ممنوع استخدام قوالب أو أمثلة محفوظة جاهزة (لا تكرر مثلاً "العودة من العمل وكوب قهوة" أو "تأسيس مشروع منزلي" إلا إذا كانا يناسبان فعلاً خريطة هذين الشخصين ونوع علاقتهما!).
- **ممنوع تماماً** الأسلوب الرومانسي المبالغ فيه أو الاستعارات الأدبية الساذجة (مثل: "رمادية الأيام"، "رياح التعب"، "المرفأ الدافئ"، "سفينة الأسرة"). الناس يريدون **فهماً نفسياً وعملياً حقيقياً** لا رواية عاطفية!
- في القسم الثاني (balanceAndFlow): اشرح **بوضوح ومباشرة كيف ولماذا** يتكامل هذان الشخصان تحديداً، ونوّع أسلوب الكتابة بين البطاقات (لا تكرر صيغة "تفكير فلان يقابل نظرة فلان"!).
- في القسم الأول (coreChemistry): أبرز فوراً أي تقاطع مهم بين الشخصية الخارجية لأحدهما والداخلية للآخر.
- في القسم الرابع (tipsToWinA و tipsToWinB): التزم بالاتجاه الصحيح 100% واجعل كل نصيحة مبنية على خريطة هذا الشخص الفريدة (3 نقاط لكل طرف، كل نقطة لها detail من جملتين واضحتين + example حقيقي مناسب لـ "${rel.ar}").
- في القسم السادس (giftsFromAToB و giftsFromBToA): اكتب **3 نقاط بالضبط** لكل طرف، وركّز بدقة على القوة النادرة وكيف تشبع حاجة حقيقية ومحددة لدى الطرف الآخر.
- في القسم السابع (avoidByAForB و avoidByBForA — **مهم جداً: بدون أي نقد أو تجريح للشخص!**):
  اعتمد سراً على ميول شخصية كل طرف المذكورة أعلاه لتعرف الخطأ المحتمل، **لكن ممنوع تماماً انتقاد الشخص أو وصفه بصفة سلبية** (مثل: "أنت تتكلم كثيراً" أو "أنت متسرع" أو "أنت متشتت").
  بدلاً من ذلك، وجّه له **إرشاداً إيجابياً مباشراً ومحترماً** يشرح **ما يفعله وما يتجنّبه ليحافظ على شريكه ولا يفقده** (مثال للأسلوب المطلوب: *"كن أكثر ثقة وطمأنة وقت الضغوط، وتجنّب زيادة توتر ${nB} عبر تقليل الكلام وخفض نبرة الصوت"*). اكتب 2 إلى 3 نقاط فقط حسب الأهمية بدون حشو، مع البديل العملي الأذكى (instead).
- بدون نسب مئوية أو أرقام توافق، وبدون عبارة "هذا التقرير إيجابي 100%"، ولا تنصح بالانفصال أبداً.

أعد النتيجة بصيغة JSON صالحة فقط (تأكد أن كل حقل ممتلئ!):
{
  "coreChemistry": { "badge": "وسم مختصر للعناصر", "headline": "عنوان واضح ومعبّر", "summary": "فقرة عملية عميقة من 3-4 جمل تشرح الخارجي والداخلي والتقاطع بينهما" },
  "balanceAndFlow": [ { "title": "عنوان عملي واضح ومباشر", "explanation": "شرح نفسي وعملي مباشر من جملتين بدون استعارات رومانسية", "example": "موقف يومي واقعي ملموس ${rel.ctxAr}" } ],
  "challengesToWatch": [ { "title": "عنوان واضح ومطمئن", "explanation": "شرح السبب الواقعي ولماذا هو طبيعي", "example": "موقف يومي واقعي + طريقة التعامل الهادئة" } ],
  "tipsToWinA": [ { "title": "عنوان عملي عن ${nA}", "detail": "جملتان واضحتان تشرحان ما يحتاجه ${nA} وكيف يكسب ${nB} تقديره", "example": "مثال أو عبارة عملية يفعلها ${nB} لـ ${nA}" } ],
  "tipsToWinB": [ { "title": "عنوان عملي عن ${nB}", "detail": "جملتان واضحتان تشرحان ما يحتاجه ${nB} وكيف يكسب ${nA} تقديره", "example": "مثال أو عبارة عملية يفعلها ${nA} لـ ${nB}" } ],
  "mutualGains": [ { "area": "المجال", "title": "عنوان واضح ومؤثر", "detail": "شرح عملي مباشر من جملتين", "example": "مثال واقعي ملموس يوضح التطبيق معاً" } ],
  "giftsFromAToB": [ { "title": "ميزة نادرة في ${nA}", "detail": "لماذا هذه القوة نادرة في ${nA} وكيف تخدم حاجة محددة لدى ${nB}", "example": "موقف عملي يستفيد فيه ${nB} من هذه القوة في ${nA}" } ],
  "giftsFromBToA": [ { "title": "ميزة نادرة في ${nB}", "detail": "لماذا هذه القوة نادرة في ${nB} وكيف تخدم حاجة محددة لدى ${nA}", "example": "موقف عملي يستفيد فيه ${nA} من هذه القوة في ${nB}" } ],
  "avoidByAForB": [ { "title": "عنوان إرشادي إيجابي لـ ${nA} بصيغة ${reportA.subject.gender === "female" ? "المؤنث (احرصي / تجنّبي)" : "المذكر (احرص / تجنّب)"} أو بصيغة المصدر", "detail": "توجيه محترم بدون نقد يخاطب ${nA} بصيغة ${reportA.subject.gender === "female" ? "المؤنث (احرصي / تجنّبي / كوني)" : "المذكر (احرص / تجنّب / كن)"} يشرح كيف يحافظ على ${nB} ولا يوتره", "instead": "خطوة عملية سريعة بصيغة ${reportA.subject.gender === "female" ? "المؤنث (امنحي / ابدئي)" : "المذكر (امنح / ابدأ)"}" } ],
  "avoidByBForA": [ { "title": "عنوان إرشادي إيجابي لـ ${nB} بصيغة ${reportB.subject.gender === "female" ? "المؤنث (احرصي / تجنّبي)" : "المذكر (احرص / تجنّب)"} أو بصيغة المصدر", "detail": "توجيه محترم بدون نقد يخاطب ${nB} بصيغة ${reportB.subject.gender === "female" ? "المؤنث (احرصي / تجنّبي / كوني)" : "المذكر (احرص / تجنّب / كن)"} يشرح كيف يحافظ على ${nA} ولا يوتره", "instead": "خطوة عملية سريعة بصيغة ${reportB.subject.gender === "female" ? "المؤنث (امنحي / ابدئي / شجعي)" : "المذكر (امنح / ابدأ / شجع)"}" } ]
}`
    : `You are a sharp, practical, deeply perceptive HotGraphic character & relationship psychologist.
Your goal is real psychological clarity and practical understanding for "${rel.en}" — NOT a flowery romance novel!

People (strictly respect each person's gender pronouns in every sentence!):
- Person A: "${nA}" | Gender: ${gA}
- Person B: "${nB}" | Gender: ${gB}

Locked Core Anchors (preserve exact core takeaways across regenerations, written in clear practical human prose with ZERO planet/degree jargon and NO raw element words like Earth/Water/Air/Fire in card titles!):
1) Core Chemistry (Sun=Outer, Moon=Inner): ${JSON.stringify(bp.coreAnchor)}
2) 5 Balance & Natural Flow Anchors: ${JSON.stringify(bp.flowAnchors)}
3) 3 Challenges / Different-Interests Anchors: ${JSON.stringify(bp.challengeAnchors)}
4) Essential Keys:
   - How ${nB} wins ${nA}'s heart & appreciation (tipsToWinA): ${JSON.stringify(bp.keysAAnchors)}
   - How ${nA} wins ${nB}'s heart & appreciation (tipsToWinB): ${JSON.stringify(bp.keysBAnchors)}
5) 5 Mutual-Gain Opportunities (100% tailored to "${rel.en}"!): ${rel.gainsEn}
6) Rare Unique Strengths Each Person Brings to the Other (EXACTLY 3 points each!):
   - 3 rare strengths in ${nA} serving ${nB}'s needs (giftsFromAToB — MUST be 3 items!): ${JSON.stringify(bp.rareStrengthsAToB)}
   - 3 rare strengths in ${nB} serving ${nA}'s needs (giftsFromBToA — MUST be 3 items!): ${JSON.stringify(bp.rareStrengthsBToA)}
7) Protective Guidance to Keep Each Other Close (2 to 3 flexible points per person — zero filler!):
   - Guidance for ${nA} to protect ${nB} (avoidByAForB): ${JSON.stringify(bp.avoidAToBAnchors)}
   - Guidance for ${nB} to protect ${nA} (avoidByBForA): ${JSON.stringify(bp.avoidBToAAnchors)}

Style Rules:
- **100% TAILORED TO THESE TWO CHARTS & "${rel.en}":** Every insight, example, and mutual gain MUST stem directly from ${nA}'s & ${nB}'s unique chart signals and the exact context of "${rel.en}" (${rel.ctxEn})! NEVER reuse generic templates like "making tea after work" or "starting a home business" unless they genuinely fit this exact chart & relationship type!
- ZERO melodramatic romance metaphors ("grey days", "winds of fatigue", "warm harbor", "laughing like children"). Deliver sharp, grounded, practical insight so people genuinely understand how their personalities work together!
- In Section 2 (balanceAndFlow): Vary writing structure across cards (do NOT repeat "${nA}'s way vs ${nB}'s method").
- Highlight Outer-to-Inner cross-resonance right away in coreChemistry.
- In Section 6 (giftsFromAToB & giftsFromBToA): Always write **EXACTLY 3** distinct rare strengths per person!
- In Section 7 (avoidByAForB & avoidByBForA — **ZERO CRITICISM!**): Silently use each person's chart tendencies to spot the risk, **but NEVER criticize or label the person** (never say "you talk too much" or "you are impatient"). Instead, give warm, dignified, protective guidance on how to act and what to avoid so they never push the other away (e.g., "Stay confident and reassuring during tough moments, and avoid making ${nB} feel more nervous by keeping your words calmer, fewer, and in a softer tone"). Write 2–3 points flexibly with a practical "instead" step.
- Zero compatibility percentages/scores, do NOT say "this report is 100% positive", never advise breaking up.

Return ONLY valid JSON:
{
  "coreChemistry": { "badge": "Short element blend", "headline": "Clear expressive headline", "summary": "3-4 grounded sentences covering Sun+Moon and outer/inner links" },
  "balanceAndFlow": [ { "title": "Clear practical title", "explanation": "2 direct insightful sentences without romance clichés", "example": "Concrete everyday example ${rel.ctxEn}" } ],
  "challengesToWatch": [ { "title": "Calm clear title", "explanation": "2 reassuring sentences explaining why it's natural", "example": "Specific everyday situation + calm smart handling" } ],
  "tipsToWinA": [ { "title": "Practical title about ${nA}", "detail": "2 clear sentences on ${nA}'s needs and how ${nB} wins ${nA}'s appreciation", "example": "Concrete gesture or phrase by ${nB} for ${nA}" } ],
  "tipsToWinB": [ { "title": "Practical title about ${nB}", "detail": "2 clear sentences on ${nB}'s needs and how ${nA} wins ${nB}'s appreciation", "example": "Concrete gesture or phrase by ${nA} for ${nB}" } ],
  "mutualGains": [ { "area": "Category", "title": "Clear inspiring title", "detail": "2 direct practical sentences", "example": "Vivid real-life example" } ],
  "giftsFromAToB": [ { "title": "Rare strength in ${nA}", "detail": "Why this trait in ${nA} is uniquely valuable and how it directly fulfills ${nB}'s needs", "example": "Concrete situation where ${nB} benefits from ${nA}'s strength" } ],
  "giftsFromBToA": [ { "title": "Rare strength in ${nB}", "detail": "Why this trait in ${nB} is uniquely valuable and how it directly fulfills ${nA}'s needs", "example": "Concrete situation where ${nA} benefits from ${nB}'s strength" } ],
  "avoidByAForB": [ { "title": "Habit ${nA} should avoid", "detail": "Why ${nA} may naturally do this and why it hurts or distances ${nB}", "instead": "The smarter practical alternative" } ],
  "avoidByBForA": [ { "title": "Habit ${nB} should avoid", "detail": "Why ${nB} may naturally do this and why it hurts or distances ${nA}", "instead": "The smarter practical alternative" } ]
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
    "v9",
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
        balanced: p.sign[lang].balanced,
        over: p.sign[lang].over || "",
        donts: p.sign[lang].donts || []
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
    version: 9,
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
    avoidByAForB: narrative.avoidByAForB,
    avoidByBForA: narrative.avoidByBForA,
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
