/**
 * HotGraphic Asset #2 — Two-Person Personality & Zodiac Compatibility Engine
 * Grounded 100% in Nasser's Positive Philosophy:
 *   - ZERO scores or percentages; never tell two people they are "incompatible".
 *   - Elements: Air = Thinkers, Fire = Energy, Earth = Security, Water = Feelings.
 *   - 180° Opposite = True Complementary Balance (lead with these!).
 *   - Air <-> Fire & Earth <-> Water (& Same Element) = On the same page / naturally comfortable.
 *   - 90° Square = Different interests/worlds (NOT conflict! Explain why it's normal & not personal).
 *   - 150° / 30° = Unique appreciation from different styles.
 *   - Mars coaching: don't stand in their way or try to force/change them.
 *   - Mercury coaching: how to enrich conversation & spark curiosity.
 *   - ~20 rich insights (cross-chart catches + 5 core Sun/Moon/Mercury/Venus/Mars insights per person).
 *   - 4 to 6 heartfelt "Mutual Gain & Untapped Opportunities" synergies (live Gemini + rich fallback).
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

function planetRoleLabel(key, ar) {
  const map = {
    Sun: ar ? "الهوية والحضور الخارجي" : "outer identity & confidence",
    Moon: ar ? "الأمان الداخلي والمشاعر" : "emotional comfort & inner heart",
    Mercury: ar ? "التفكير والفضول والحوار" : "curiosity, thinking & communication",
    Venus: ar ? "الاستمتاع والمودة وما يُسعد القلب" : "affection, appreciation & what brings joy",
    Mars: ar ? "الدافع القوي والحركة والاندفاع" : "drive, momentum & bold action",
    Jupiter: ar ? "التوسع والطموح والوفرة" : "growth, ambition & generosity",
    Saturn: ar ? "الالتزام والمسؤولية والبناء الطويل" : "commitment, structure & long-term building",
    Uranus: ar ? "التجديد والحرية والأفكار المبتكرة" : "fresh ideas, independence & originality",
    Neptune: ar ? "الخيال والإلهام والروحانية" : "imagination, empathy & inspiration",
    Pluto: ar ? "العمق والصدق والتحول الجذري" : "deep honesty, loyalty & transformation"
  };
  return map[key] || key;
}

function buildDualEmblemSvg(reportA, reportB, relLabel, ar) {
  const signA = reportA.placements.find((p) => p.planetKey === "Sun");
  const signB = reportB.placements.find((p) => p.planetKey === "Sun");
  const elA = ELEMENT_META[signA?.elementKey || "Air"][ar ? "ar" : "en"];
  const elB = ELEMENT_META[signB?.elementKey || "Water"][ar ? "ar" : "en"];
  const nameA = String(reportA.subject.name || "Person A").slice(0, 18);
  const nameB = String(reportB.subject.name || "Person B").slice(0, 18);
  const titleText = ar ? `دليل التوافق وفهم العلاقة — ${relLabel}` : `Relationship & Understanding Guide — ${relLabel}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 190" style="width:100%;max-width:760px;height:auto;border-radius:16px;display:block;margin:0 auto;direction:ltr;">
  <defs>
    <linearGradient id="hgMatchBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#393747"/>
      <stop offset="100%" stop-color="#2c2a38"/>
    </linearGradient>
  </defs>
  <rect width="760" height="190" rx="16" fill="url(#hgMatchBg)"/>
  <rect x="0" y="182" width="760" height="8" rx="4" fill="#F24F26"/>

  <text x="380" y="34" text-anchor="middle" fill="#D1D1D1" font-size="14" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">${titleText}</text>

  <!-- Person A Circle -->
  <circle cx="155" cy="108" r="46" fill="#2c2a38" stroke="#F24F26" stroke-width="3"/>
  <text x="155" y="106" text-anchor="middle" fill="#FFFFFF" font-size="30">${signA?.signSymbol || "✦"}</text>
  <text x="155" y="132" text-anchor="middle" fill="#F24F26" font-size="12" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">${signA?.signName || ""}</text>
  <text x="155" y="172" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">${nameA} · ${elA.role}</text>

  <!-- Center Harmony Bridge -->
  <line x1="220" y1="108" x2="540" y2="108" stroke="#F24F26" stroke-width="2" stroke-dasharray="6,6" opacity="0.8"/>
  <circle cx="380" cy="108" r="28" fill="#F24F26"/>
  <text x="380" y="116" text-anchor="middle" fill="#FFFFFF" font-size="22" font-weight="800">⇄</text>
  <text x="380" y="156" text-anchor="middle" fill="#D1D1D1" font-size="12" font-family="Tajawal, Segoe UI, sans-serif">${ar ? "تفهّم · توازن · مكاسب مشتركة" : "Understanding · Balance · Mutual Gain"}</text>

  <!-- Person B Circle -->
  <circle cx="605" cy="108" r="46" fill="#2c2a38" stroke="#F24F26" stroke-width="3"/>
  <text x="605" y="106" text-anchor="middle" fill="#FFFFFF" font-size="30">${signB?.signSymbol || "✦"}</text>
  <text x="605" y="132" text-anchor="middle" fill="#F24F26" font-size="12" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">${signB?.signName || ""}</text>
  <text x="605" y="172" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="700" font-family="Tajawal, Segoe UI, sans-serif">${nameB} · ${elB.role}</text>
</svg>`;
}

function buildElementSummary(reportA, reportB, rel, ar) {
  const sunA = reportA.placements.find((p) => p.planetKey === "Sun");
  const sunB = reportB.placements.find((p) => p.planetKey === "Sun");
  const elKeyA = sunA?.elementKey || "Air";
  const elKeyB = sunB?.elementKey || "Water";
  const mA = ELEMENT_META[elKeyA][ar ? "ar" : "en"];
  const mB = ELEMENT_META[elKeyB][ar ? "ar" : "en"];
  const pairType = classifyElementPair(elKeyA, elKeyB);
  const nameA = reportA.subject.name;
  const nameB = reportB.subject.name;

  const isExactOpposite = Math.abs(((sunA?.signIndex ?? 0) - (sunB?.signIndex ?? 0) + 12) % 12) === 6;

  if (isExactOpposite) {
    return {
      pairType: "balancing-opposite",
      badge: ar ? "توازن تكميلي (180°)" : "Complementary Balance (180°)",
      headline: ar
        ? `${nameA} (${mA.role}) و${nameB} (${mB.role}) — توازن طبيعي يكمّل كل طرف الآخر`
        : `${nameA} (${mA.role}) & ${nameB} (${mB.role}) — Natural Complementary Balance`,
      summary: ar
        ? `${nameA} ينتمي إلى ${mA.role} (${mA.desc})، بينما ${nameB} ينتمي إلى ${mB.role} (${mB.desc}). هذا التقابل التكميلي يعني أن ما يتميز به أحدهما يوازن الآخر ويمنحه زاوية جديدة ومفيدة ${rel.ctxAr}.`
        : `${nameA} brings ${mA.role} (${mA.desc}) while ${nameB} brings ${mB.role} (${mB.desc}). This natural 180° balance means each person's strengths genuinely steady and complete the other ${rel.ctxEn}.`
    };
  }
  if (pairType === "air-fire") {
    return {
      pairType,
      badge: ar ? "على نفس الموجة (فكر + طاقة)" : "On the Same Page (Thinkers + Energy)",
      headline: ar
        ? `${nameA} (${mA.role}) و${nameB} (${mB.role}) — انسجام طبيعي وحماس متبادل`
        : `${nameA} (${mA.role}) & ${nameB} (${mB.role}) — Naturally On the Same Page`,
      summary: ar
        ? `العنصر الهوائي (${ELEMENT_META.Air.ar.role}) والناري (${ELEMENT_META.Fire.ar.role}) على نفس الصفحة بطبيعتهما؛ الأفكار الذكية تشعل الحماس والطاقة تحول الأفكار إلى واقع حيوي ${rel.ctxAr}. هذا التناغم يجعل التواصل سهلاً ومريحاً دون تكلف.`
        : `Air (${ELEMENT_META.Air.en.role}) and Fire (${ELEMENT_META.Fire.en.role}) naturally click on the same wavelength: fresh ideas fuel energy, and bold energy brings ideas to life ${rel.ctxEn}.`
    };
  }
  if (pairType === "earth-water") {
    return {
      pairType,
      badge: ar ? "ارتياح طبيعي (أمان + مشاعر)" : "Naturally Comfortable (Security + Feelings)",
      headline: ar
        ? `${nameA} (${mA.role}) و${nameB} (${mB.role}) — دفء واستقرار متبادل`
        : `${nameA} (${mA.role}) & ${nameB} (${mB.role}) — Warmth & Practical Security`,
      summary: ar
        ? `العنصر الترابي (${ELEMENT_META.Earth.ar.role}) والمائي (${ELEMENT_META.Water.ar.role}) ينسجمان بشكل طبيعي؛ الأمان والاستقرار يحتضن المشاعر بصدق، والمشاعر الدافئة تضيف حياة وعمقاً لهذا الاستقرار ${rel.ctxAr}.`
        : `Earth (${ELEMENT_META.Earth.en.role}) and Water (${ELEMENT_META.Water.en.role}) feel naturally at home together: steady security protects heartfelt feelings, and genuine warmth enriches stability ${rel.ctxEn}.`
    };
  }
  if (pairType === "same") {
    return {
      pairType,
      badge: ar ? `نفس الطبيعة (${mA.role})` : `Shared Element (${mA.role})`,
      headline: ar
        ? `${nameA} و${nameB} كلاهما من ${mA.role} — تفاهم سريع ولغة واحدة`
        : `${nameA} & ${nameB} Are Both ${mA.role} — Instant Shared Language`,
      summary: ar
        ? `كلاهما يتشارك نفس البوصلة الأساسية (${mA.desc})، مما يجعل التفاهم سريعاً وسلساً ${rel.ctxAr}. يكفي فقط منح كل طرف مساحته الخاصة للتعبير بحرية.`
        : `Both share the same core language (${mA.desc}), making mutual understanding natural ${rel.ctxEn}. Simply leave room for each person's individual expression.`
    };
  }
  return {
    pairType: "different-worlds",
    badge: ar ? `عالمَان مختلفان يكملان بعضهما (${mA.role} + ${mB.role})` : `Two Distinct Worlds (${mA.role} + ${mB.role})`,
    headline: ar
      ? `${nameA} (${mA.role}) و${nameB} (${mB.role}) — اهتمامات مختلفة لكن علاقة رائعة بالتفهم`
      : `${nameA} (${mA.role}) & ${nameB} (${mB.role}) — Different Interests, Rich Connection`,
    summary: ar
      ? `${nameA} ينطلق من عالم ${mA.role} (${mA.desc}) بينما ${nameB} ينطلق من عالم ${mB.role} (${mB.desc}). اختلاف العالمين لا يعني أبداً وجود خلاف أو عدم توافق — بل يعني فقط أن لكل منهما اهتماماته الخاصة، وعندما يحترم كل طرف طبيعة الآخر دون محاولة تغييره تنشأ علاقة دافئة ومثرية للغاية ${rel.ctxAr}.`
      : `${nameA} leads with ${mA.role} (${mA.desc}) while ${nameB} leads with ${mB.role} (${mB.desc}). Different worlds never mean conflict or incompatibility — they simply mean different hobbies and rhythms. When each respects the other's nature without forcing it, the bond becomes deeply rewarding ${rel.ctxEn}.`
  };
}

function analyzeCrossAspects(reportA, reportB, rel, ar) {
  const pA = reportA.placements || [];
  const pB = reportB.placements || [];
  const nameA = reportA.subject.name;
  const nameB = reportB.subject.name;

  const balances = [];
  const samePage = [];
  const differentWorlds = [];
  const seenPairs = new Set();

  const priorityOrder = { Sun: 1, Moon: 2, Mercury: 3, Venus: 4, Mars: 5, Jupiter: 6, Saturn: 7, Uranus: 8, Neptune: 9, Pluto: 10 };

  for (const a of pA) {
    for (const b of pB) {
      const pairId = `${a.planetKey}-${b.planetKey}`;
      if (seenPairs.has(pairId)) continue;
      const diff = angleDiff(a.longitude, b.longitude);
      const signDist = Math.min((a.signIndex - b.signIndex + 12) % 12, (b.signIndex - a.signIndex + 12) % 12);
      const weight = (priorityOrder[a.planetKey] || 10) + (priorityOrder[b.planetKey] || 10);

      // 1) Balancing (~180° opposite or exact opposite signs within 18°)
      if (Math.abs(diff - 180) <= 12 || (signDist === 6 && Math.abs(diff - 180) <= 22)) {
        seenPairs.add(pairId);
        const roleA = planetRoleLabel(a.planetKey, ar);
        const roleB = planetRoleLabel(b.planetKey, ar);
        let tip;
        if (a.planetKey === "Mars" || b.planetKey === "Mars") {
          const marsOwner = a.planetKey === "Mars" ? nameA : nameB;
          const otherOwner = a.planetKey === "Mars" ? nameB : nameA;
          const otherRole = a.planetKey === "Mars" ? roleB : roleA;
          tip = ar
            ? `عندما يتحرك ${marsOwner} باندفاع أو حماس قوي ${rel.ctxAr}، فإن ${otherOwner} يملك توازناً ذكياً عبر ${otherRole}. لا تقف في وجه اندفاع ${marsOwner} لتحاول تغييره، بل قدّم له رؤيتك بهدوء فسيجد فيها قيمة عالية جداً توازنه وتساعده على اتخاذ قرار أفضل.`
            : `When ${marsOwner} moves with strong drive or urgency ${rel.ctxEn}, ${otherOwner} naturally balances that momentum through ${otherRole}. Instead of blocking or trying to change ${marsOwner}, offer your calm perspective — they will genuinely value it.`;
        } else if (a.planetKey === "Mercury" || b.planetKey === "Mercury") {
          const mercOwner = a.planetKey === "Mercury" ? nameA : nameB;
          const otherOwner = a.planetKey === "Mercury" ? nameB : nameA;
          const otherRole = a.planetKey === "Mercury" ? roleB : roleA;
          tip = ar
            ? `فضول ${mercOwner} وطريقة تفكيره توازن بشكل رائع جانب ${otherRole} لدى ${otherOwner}. الحوار الهادئ وتبادل الآراء ${rel.ctxAr} يمنح الطرفين وضوحاً وراحة أكبر.`
            : `${mercOwner}'s curiosity and insights directly balance ${otherOwner}'s ${otherRole}. Sharing open thoughts ${rel.ctxEn} gives both of you fresh clarity.`;
        } else {
          tip = ar
            ? `يمتلك ${nameA} قوة واضحة في جانب ${roleA} توازن بشكل تكميلي جانب ${roleB} لدى ${nameB}. الاستفادة من زاوية كل طرف ${rel.ctxAr} تجعل قراراتكما أكثر اتزاناً ونجاحاً.`
            : `${nameA}'s strength in ${roleA} naturally balances ${nameB}'s ${roleB}. Leaning on each other's perspective ${rel.ctxEn} creates steadier, wiser outcomes.`;
        }
        balances.push({
          weight,
          angle: Math.round(diff),
          planetA: a.planetKey,
          planetB: b.planetKey,
          title: ar
            ? `توازن تكميلي: ${roleA} (${nameA}) ⇄ ${roleB} (${nameB})`
            : `Complementary Balance: ${nameA}'s ${roleA} ⇄ ${nameB}'s ${roleB}`,
          advice: tip
        });
      }
      // 2) Different Worlds (~90° Square — NOT conflict, just different interests!)
      else if (Math.abs(diff - 90) <= 8 && weight <= 11) {
        seenPairs.add(pairId);
        const roleA = planetRoleLabel(a.planetKey, ar);
        const roleB = planetRoleLabel(b.planetKey, ar);
        const isMars = a.planetKey === "Mars" || b.planetKey === "Mars";
        const marsNoteAr = isMars
          ? ` (خصوصاً عند الحماس أو التوتر: اترك له مساحته ولا تحاول الوقوف في طريقه أو تغييره لحظتها، فهذا أمر طبيعي تماماً).`
          : ` (هذا أمر طبيعي جداً وليس شخصياً على الإطلاق).`;
        const marsNoteEn = isMars
          ? ` (Especially when their drive kicks in: avoid blocking or trying to change them in the moment — giving space keeps everything calm).`
          : ` (This is completely normal and never personal).`;

        differentWorlds.push({
          weight,
          angle: Math.round(diff),
          planetA: a.planetKey,
          planetB: b.planetKey,
          title: ar
            ? `اختلاف اهتمامات طبيعي: ${roleA} (${nameA}) و${roleB} (${nameB})`
            : `Different Interests (Normal): ${nameA}'s ${roleA} & ${nameB}'s ${roleB}`,
          advice: ar
            ? `في هذا الجانب تحديداً، قد لا يشارك الطرف الآخر نفس الاهتمام أو الحماس بنفس الطريقة ${rel.ctxAr} — مثل شخص يحب رياضة معينة والآخر يفضل هواية مختلفة. لا تغضب إن لم يتفاعل بحماس هنا، وتقبّل هذا الاختلاف بهدوء لتقليل أي سوء فهم${marsNoteAr}`
            : `In this specific area, the other person simply isn't wired for the exact same interest ${rel.ctxEn} — like one person loving football and the other loving art. Don't take it personally if they seem uninterested here; relaxing your expectation immediately removes tension${marsNoteEn}`
        });
      }
      // 3) Same Page (Air-Fire, Earth-Water, or Same Element on core planets within 10° of 0/60/120)
      else if (weight <= 10 && (diff <= 10 || Math.abs(diff - 60) <= 8 || Math.abs(diff - 120) <= 8)) {
        const pairEl = classifyElementPair(a.elementKey, b.elementKey);
        if (pairEl === "air-fire" || pairEl === "earth-water" || pairEl === "same") {
          seenPairs.add(pairId);
          const roleA = planetRoleLabel(a.planetKey, ar);
          const roleB = planetRoleLabel(b.planetKey, ar);
          const eA = ELEMENT_META[a.elementKey][ar ? "ar" : "en"].role;
          const eB = ELEMENT_META[b.elementKey][ar ? "ar" : "en"].role;
          samePage.push({
            weight,
            angle: Math.round(diff),
            planetA: a.planetKey,
            planetB: b.planetKey,
            title: ar
              ? `على نفس الصفحة: ${roleA} (${nameA}) مع ${roleB} (${nameB})`
              : `On the Same Page: ${nameA}'s ${roleA} & ${nameB}'s ${roleB}`,
            advice: ar
              ? `هنا يلتقي طابع (${eA}) مع (${eB}) بسلاسة مريحة جداً ${rel.ctxAr}، فيسهل التفاهم والانسجام وتبادل الدعم دون مجهود كبير.`
              : `Here ${eA} meets ${eB} effortlessly ${rel.ctxEn}, making warmth, agreement, and shared enjoyment come naturally.`
          });
        }
      }
    }
  }

  balances.sort((x, y) => x.weight - y.weight);
  samePage.sort((x, y) => x.weight - y.weight);
  differentWorlds.sort((x, y) => x.weight - y.weight);

  return {
    balancingCatches: balances.slice(0, 6),
    samePageCatches: samePage.slice(0, 4),
    differentWorldCatches: differentWorlds.slice(0, 4)
  };
}

function buildCoreFiveForPerson(personReport, partnerName, rel, ar) {
  const keys = ["Sun", "Moon", "Mercury", "Venus", "Mars"];
  const pName = personReport.subject.name;
  return keys.map((k) => {
    const pl = personReport.placements.find((p) => p.planetKey === k);
    const el = ELEMENT_META[pl?.elementKey || "Air"][ar ? "ar" : "en"];
    const role = planetRoleLabel(k, ar);
    let guide = "";
    if (k === "Sun") {
      guide = ar
        ? `يزدهر ${pName} عندما يجد تقديراً لطبيعته (${el.role}) ${rel.ctxAr}؛ امنحه مساحة ليبرز نقاط قوته (${pl?.balanced || ""}) فسيعطيك أفضل ما عنده.`
        : `${pName} shines brightest when appreciated for their ${el.role} nature ${rel.ctxEn}; celebrate their core strengths (${pl?.balanced || ""}) and they'll give you their best.`;
    } else if (k === "Moon") {
      guide = ar
        ? `في داخله يبحث ${pName} عن الراحة والأمان عبر (${el.desc}). عندما يوفر له ${partnerName} هذا الهدوء العاطفي، يشعر بالانتماء والاطمئنان العميق.`
        : `Deep down, ${pName} feels safe through ${el.desc}. When ${partnerName} offers that calm emotional space, trust deepens effortlessly.`;
    } else if (k === "Mercury") {
      guide = ar
        ? `لتحسين التواصل مع ${pName}، شاركه الحوار الذي يحرك فضوله بأسلوب (${el.role}) واستمع لأفكاره باهتمام حقيقي — فهذا مفتاح كسب انتباهه ${rel.ctxAr}.`
        : `To enrich conversations with ${pName}, engage their ${el.role} curiosity and listen with genuine interest — it's the fastest way to connect ${rel.ctxEn}.`;
    } else if (k === "Venus") {
      guide = ar
        ? `يسعد قلب ${pName} بالأمور التي تعكس (${pl?.balanced || el.desc}). المبادرات البسيطة في هذا الاتجاه تجعل ${partnerName} أقرب وأكثر تأثيراً في قلبه.`
        : `${pName}'s heart lights up through ${pl?.balanced || el.desc}. Simple gestures in this style quickly win their warmth and appreciation.`;
    } else {
      guide = ar
        ? `عندما يتحمس ${pName} أو يندفع لحل أمر ما، تذكّر ألا تقف في وجهه أو تحاول تغييره لحظتها — بل امنحه ثقتك ومساحته، ثم ناقشه بهدوء بعد أن يهدأ.`
        : `When ${pName}'s drive kicks into high gear, avoid blocking or trying to change them in the moment — give them breathing room and share ideas calmly afterward.`;
    }
    return {
      planetKey: k,
      area: role,
      elementRole: el.role,
      insight: guide
    };
  });
}

function buildFallbackMutualGains(reportA, reportB, rel, ar) {
  const nameA = reportA.subject.name;
  const nameB = reportB.subject.name;
  const sunA = reportA.placements.find((p) => p.planetKey === "Sun");
  const sunB = reportB.placements.find((p) => p.planetKey === "Sun");
  const elA = ELEMENT_META[sunA?.elementKey || "Air"][ar ? "ar" : "en"];
  const elB = ELEMENT_META[sunB?.elementKey || "Water"][ar ? "ar" : "en"];

  if (ar) {
    return [
      {
        area: "التعاون والمشاريع المشتركة",
        title: `فرصة تكامل رائعة بين ${nameA} و${nameB}`,
        detail: `${nameA} يجلب طابع (${elA.role}) و${nameB} يجلب طابع (${elB.role}). إذا اجتمعتما على هدف أو مشروع مشترك ${rel.ctxAr} ووزعتما الأدوار بحيث يتولى كل شخص ما يتقنه بطبيعته، ستحققان نتائج أقوى بكثير من العمل الفردي.`
      },
      {
        area: "الاهتمام وتقبّل العطاء",
        title: "اسمح للطرف الآخر أن يسعدك بطريقته",
        detail: `أحياناً يبذل أحد الطرفين جهداً صادقاً لدعم الآخر أو الاهتمام بتفاصيله لأن ذلك يُسعده فعلاً. قبول هذا الدعم بامتنان وابتسامة يجعل المعطي أكثر سعادة ويزيد التقارب بينكما.`
      },
      {
        area: "الحوار وحل المشكلات",
        title: "تحويل اختلاف الزوايا إلى حلول أذكى",
        detail: `بدلاً من توقّع أن يفكر الطرف الآخر بنفس طريقتك تماماً، اسأله عن رأيه الهادئ عند أي قرار مهم؛ زاويته المختلفة تكشف تفاصيل قد لا تنتبه لها وحدك.`
      },
      {
        area: "التشجيع والدعم المتبادل",
        title: "مفتاح إخراج أفضل نسخة من كل طرف",
        detail: `تشجيع ${nameA} على التألق في نقاط قوته ومنح ${nameB} التقدير والإنصات الحقيقي يخلق بيئة مريحة تجعل كليكما أكثر نجاحاً وهدوءاً.`
      }
    ];
  }
  return [
    {
      area: "Projects & Shared Goals",
      title: `Untapped Synergy Between ${nameA} & ${nameB}`,
      detail: `${nameA} brings ${elA.role} while ${nameB} brings ${elB.role}. Teaming up on a shared goal ${rel.ctxEn} — letting each own what comes naturally — produces far better results than working solo.`
    },
    {
      area: "Caring & Receiving",
      title: "Let Each Other Give in Their Natural Way",
      detail: `When one partner naturally enjoys supporting or caring for the other, gladly accepting that care and letting yourself shine actually makes the giver happier and strengthens the bond.`
    },
    {
      area: "Problem-Solving & Perspective",
      title: "Turn Different Angles Into Smarter Decisions",
      detail: `Instead of expecting identical reactions, ask for the other person's calm perspective on big decisions — their different lens catches valuable details you might miss.`
    },
    {
      area: "Coaching, Listening & Support",
      title: "Bring Out Each Other's Best",
      detail: `Celebrating ${nameA}'s core strengths while giving ${nameB} genuine listening and appreciation builds a warm, uplifting space where both thrive.`
    }
  ];
}

async function generateTouchingMutualGainsWithGemini({ reportA, reportB, cross, rel, ar }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return { gains: buildFallbackMutualGains(reportA, reportB, rel, ar), aiLive: false };

  const models = [
    process.env.SEO_GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite",
    "gemini-flash-lite-latest"
  ].filter((v, i, a) => v && a.indexOf(v) === i);

  const brief = (r) => r.placements.slice(0, 7).map((p) => `${p.planetKey}:${p.signName}(House ${p.house},${p.elementKey})`).join(", ");
  const prompt = ar
    ? `أنت مستشار علاقات وشخصيات إيجابي ودافئ يتبع منهج HotGraphic.
الشخص الأول: ${reportA.subject.name} (${reportA.subject.gender}) — ${brief(reportA)}
الشخص الثاني: ${reportB.subject.name} (${reportB.subject.gender}) — ${brief(reportB)}
نوع العلاقة: ${rel.ar}
أبرز نقاط التوازن (180°): ${cross.balancingCatches.map((c) => c.title).join(" | ") || "تنوع غني في الطاقات"}

المطلوب: اكتب 5 فرص "مكسب مشترك" مؤثرة وواقعية جداً قد يفوّتها الطرفان إن لم ينتبها إليها (مثل: تعاون مالي/مشروع، تقبّل اهتمام الطرف الآخر والتألق لإسعاده، الحوار الصادق، حل المشكلات، الدعم والتوجيه، الإنصات).
القواعد الصارمة:
- إيجابي 100%، بدون أي أرقام توافق أو نسب مئوية، وبدون ذكر أسماء الكواكب أو الأرقام الفلكية داخل النص (تحدث بلغة إنسانية دافئة ومباشرة عن ${reportA.subject.name} و${reportB.subject.name}).
- اجعل الأمثلة واقعية ومناسبة لـ ${rel.ar} مع روح دافئة ومؤثرة.
أعد النتيجة بصيغة JSON فقط:
{"gains":[{"area":"المجال","title":"عنوان دافئ ومؤثر","detail":"شرح عملي مؤثر من 2-3 جمل"}]}`
    : `You are a warm, positive HotGraphic relationship & character advisor.
Person A: ${reportA.subject.name} (${reportA.subject.gender}) — ${brief(reportA)}
Person B: ${reportB.subject.name} (${reportB.subject.gender}) — ${brief(reportB)}
Relationship Type: ${rel.en}
Key 180° Balancing Catches: ${cross.balancingCatches.map((c) => c.title).join(" | ") || "Rich complementary mix"}

Write 5 deeply touching, realistic "Mutual Gain & Untapped Opportunity" insights they could otherwise miss (covering areas like: projects/income synergy, gladly accepting the other's care so both feel happier, honest communication, problem-solving, coaching/supporting/listening).
Strict rules:
- 100% positive, ZERO scores/percentages, ZERO planet/house jargon in the text (speak warmly and humanly about ${reportA.subject.name} and ${reportB.subject.name}).
- Tailor examples realistically to ${rel.en}.
Return ONLY valid JSON:
{"gains":[{"area":"Category","title":"Heartfelt Title","detail":"2-3 practical, touching sentences"}]}`;

  for (const model of models) {
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), 16000);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ac.signal,
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.7 }
          })
        }
      );
      const data = await res.json();
      if (!res.ok) continue;
      const parts = data.candidates?.[0]?.content?.parts || [];
      const txt = parts.find((p) => !p.thought && typeof p.text === "string")?.text || parts[0]?.text || "";
      const parsed = JSON.parse(txt.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim());
      if (Array.isArray(parsed.gains) && parsed.gains.length >= 3) {
        return { gains: parsed.gains.slice(0, 6), aiLive: true };
      }
    } catch {
      // try next model
    } finally {
      clearTimeout(t);
    }
  }
  return { gains: buildFallbackMutualGains(reportA, reportB, rel, ar), aiLive: false };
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

  const elementChemistry = buildElementSummary(reportA, reportB, rel, ar);
  const cross = analyzeCrossAspects(reportA, reportB, rel, ar);
  const coreA = buildCoreFiveForPerson(reportA, reportB.subject.name, rel, ar);
  const coreB = buildCoreFiveForPerson(reportB, reportA.subject.name, rel, ar);
  const { gains: mutualGains, aiLive } = await generateTouchingMutualGainsWithGemini({ reportA, reportB, cross, rel, ar });
  const headerSvg = buildDualEmblemSvg(reportA, reportB, ar ? rel.ar : rel.en, ar);

  const sunA = reportA.placements.find((p) => p.planetKey === "Sun");
  const sunB = reportB.placements.find((p) => p.planetKey === "Sun");

  return {
    type: "compatibility",
    language: ar ? "ar" : "en",
    relationshipType: relKey,
    relationshipLabel: ar ? rel.ar : rel.en,
    aiLive,
    generatedAt: new Date().toISOString(),
    // Compatible summary fields so saved_reports displays cleanly alongside Asset #1 reports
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
      sunSymbol: sunA?.signSymbol || "",
      element: ELEMENT_META[sunA?.elementKey || "Air"][ar ? "ar" : "en"]
    },
    personB: {
      name: reportB.subject.name,
      gender: reportB.subject.gender,
      birthDate: reportB.subject.birthDate,
      birthCity: reportB.subject.birthCity,
      sunSign: sunB?.signName || "",
      sunSymbol: sunB?.signSymbol || "",
      element: ELEMENT_META[sunB?.elementKey || "Water"][ar ? "ar" : "en"]
    },
    headerSvg,
    disclaimer: ar
      ? "ملاحظة هامة: هذا الدليل إيجابي 100% يهدف لتعميق الفهم والانسجام دون أحكام أو نسب توافق — فكل علاقة تنجح بالتفهم المتبادل. جميع الأمثلة الواقعية المذكورة هي للتوضيح والإلهام وليست قواعد صارمة."
      : "Important Note: This 100% positive guide focuses on deeper understanding and mutual appreciation — zero scores, because any two people can build a thriving bond. Real-life examples are for illustration and inspiration, not strict rules.",
    elementChemistry,
    balancingCatches: cross.balancingCatches,
    samePageCatches: cross.samePageCatches,
    differentWorldCatches: cross.differentWorldCatches,
    corePersonA: coreA,
    corePersonB: coreB,
    mutualGains,
    suggestedQuestions: ar
      ? [
          `كيف يتحاور ${reportA.subject.name} مع ${reportB.subject.name} عند اختلاف الرأي بهدوء؟`,
          `ما أفضل طريقة ليسعد ${reportA.subject.name} قلب ${reportB.subject.name}؟`,
          `ما المشروع أو الهدف المشترك الأنسب لهما معاً؟`,
          `كيف يتجنبان سوء الفهم عندما تختلف اهتماماتهما؟`
        ]
      : [
          `How can ${reportA.subject.name} and ${reportB.subject.name} handle disagreements calmly?`,
          `What's the warmest way for ${reportA.subject.name} to win ${reportB.subject.name}'s appreciation?`,
          `What shared goal or project fits them best together?`,
          `How can they stay relaxed when their hobbies or interests differ?`
        ],
    // Compact chart snapshot for the live AI Relationship Advisor
    _charts: {
      a: reportA.placements.slice(0, 10).map((p) => ({ planet: p.planetKey, sign: p.signName, house: p.house, element: p.elementKey })),
      b: reportB.placements.slice(0, 10).map((p) => ({ planet: p.planetKey, sign: p.signName, house: p.house, element: p.elementKey }))
    }
  };
}

/**
 * Inspiring Built-In Real-Life Example (Air Thinker / Gemini + Water Feelings / Pisces)
 * Lets guests preview the warm, non-judgmental HotGraphic style before signing in.
 */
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
