/**
 * Asset #1: Official Character Profile & Natal Chart Report Engine
 *
 * - Always third-person Character Profile about [Name] with explicit Male / Female grammar (EN & AR).
 * - Uses birth city's real local timezone (12:00 noon local time) matching Astrotheme.
 * - Official Zodiac Emblem SVG (mirrored cleanly for Arabic RTL) + Astrotheme-style Natal Chart Wheel SVG.
 * - Clean human Summaries, Things to Do/Avoid, and 7-point How-to-Deal guide (zero planet jargon at end).
 */

import * as Astronomy from "astronomy-engine";
import { ASPECTS, HOUSES, PLANETS, SIGNS } from "./natal-data.js";
import { generateNatalWheelSvg, generateZodiacEmblemSvg } from "./natal-svg.js";

function normalizeDeg(deg) {
  return ((deg % 360) + 360) % 360;
}

function getPlanetLongitude(planetKey, time) {
  if (planetKey === "Sun") return normalizeDeg(Astronomy.SunPosition(time).elon);
  if (planetKey === "Moon") return normalizeDeg(Astronomy.EclipticGeoMoon(time).lon);
  const vec = Astronomy.GeoVector(planetKey, time, true);
  return normalizeDeg(Astronomy.Ecliptic(vec).elon);
}

const KNOWN_CITY_TZ = [
  { match: /jubail|الجبيل|riyadh|الرياض|jeddah|جدة|dammam|الدمام|khobar|الخبر|makkah|mecca|مكة|madinah|medina|المدينة|abha|أبها|taif|الطائف|tabuk|تبوك|qassim|القصيم|saudi|السعودية/i, tz: "Asia/Riyadh" },
  { match: /dubai|دبي|abu dhabi|أبوظبي|sharjah|الشارقة|uae|الإمارات/i, tz: "Asia/Dubai" },
  { match: /muscat|مسقط|oman|عمان/i, tz: "Asia/Muscat" },
  { match: /kuwait|الكويت/i, tz: "Asia/Kuwait" },
  { match: /doha|الدوحة|qatar|قطر/i, tz: "Asia/Qatar" },
  { match: /manama|المنامة|bahrain|البحرين/i, tz: "Asia/Bahrain" },
  { match: /cairo|القاهرة|alexandria|الإسكندرية|giza|الجيزة|egypt|مصر/i, tz: "Africa/Cairo" },
  { match: /amman|عمّان|jordan|الأردن/i, tz: "Asia/Amman" },
  { match: /baghdad|بغداد|iraq|العراق/i, tz: "Asia/Baghdad" },
  { match: /beirut|بيروت|lebanon|لبنان/i, tz: "Asia/Beirut" },
  { match: /damascus|دمشق|syria|سوريا/i, tz: "Asia/Damascus" },
  { match: /sanaa|صنعاء|aden|عدن|yemen|اليمن/i, tz: "Asia/Aden" },
  { match: /istanbul|إسطنبول|ankara|أنقرة|turkey|تركيا/i, tz: "Europe/Istanbul" },
  { match: /casablanca|الدار البيضاء|rabat|الرباط|morocco|المغرب/i, tz: "Africa/Casablanca" },
  { match: /tunis|تونس|tunisia|تونس/i, tz: "Africa/Tunis" },
  { match: /algiers|الجزائر|algeria|الجزائر/i, tz: "Africa/Algiers" },
  { match: /london|uk|britain/i, tz: "Europe/London" },
  { match: /paris|france/i, tz: "Europe/Paris" },
  { match: /new york|boston|miami|washington/i, tz: "America/New_York" },
  { match: /los angeles|san francisco|seattle/i, tz: "America/Los_Angeles" },
  { match: /tokyo|japan/i, tz: "Asia/Tokyo" }
];

const cityTzCache = new Map();

export async function resolveCityTimezone(city) {
  const clean = String(city || "").trim();
  if (!clean) return "UTC";
  if (cityTzCache.has(clean.toLowerCase())) return cityTzCache.get(clean.toLowerCase());

  for (const entry of KNOWN_CITY_TZ) {
    if (entry.match.test(clean)) {
      cityTzCache.set(clean.toLowerCase(), entry.tz);
      return entry.tz;
    }
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(clean)}&count=1&format=json`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      const tz = data?.results?.[0]?.timezone;
      if (tz) {
        cityTzCache.set(clean.toLowerCase(), tz);
        return tz;
      }
    }
  } catch {
    // Fallback cleanly when offline
  }
  return "UTC";
}

function localNoonToUtcDate(year, month, day, timeZone) {
  const noonUtcGuess = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  if (!timeZone || timeZone === "UTC") return noonUtcGuess;
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).formatToParts(noonUtcGuess);
    const get = (t) => Number(parts.find((p) => p.type === t)?.value || 0);
    const localAsUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"), get("second"));
    const offsetMs = localAsUtc - noonUtcGuess.getTime();
    return new Date(noonUtcGuess.getTime() - offsetMs);
  } catch {
    return noonUtcGuess;
  }
}

export function computeNatalChart(birthDateStr, timeZone = "UTC") {
  const match = String(birthDateStr || "").trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!match) {
    throw new Error("Birth date must use YYYY-MM-DD format (e.g., 1992-05-26).");
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    throw new Error("Invalid calendar date.");
  }

  const date = localNoonToUtcDate(year, month, day, timeZone);
  const time = Astronomy.MakeTime(date);

  const placements = PLANETS.map((planet) => {
    const lon = getPlanetLongitude(planet.key, time);
    const signIndex = Math.floor(lon / 30) % 12;
    const degreeInSign = Number((lon % 30).toFixed(1));
    const sign = SIGNS[signIndex];
    const house = HOUSES[sign.house];
    return {
      planetKey: planet.key,
      planetSymbol: planet.symbol,
      color: planet.color,
      tier: planet.tier,
      rank: planet.rank,
      longitude: Number(lon.toFixed(2)),
      degreeInSign,
      signKey: sign.key,
      signSymbol: sign.symbol,
      houseNumber: sign.house,
      planet,
      sign,
      house
    };
  });

  const aspects = [];
  for (let i = 0; i < placements.length; i++) {
    for (let j = i + 1; j < placements.length; j++) {
      const a = placements[i];
      const b = placements[j];
      let diff = Math.abs(a.longitude - b.longitude);
      if (diff > 180) diff = 360 - diff;
      for (const asp of ASPECTS) {
        const orb = Math.abs(diff - asp.angle);
        if (orb <= asp.orb) {
          aspects.push({
            planetA: a.planetKey,
            planetB: b.planetKey,
            aspectKey: asp.key,
            symbol: asp.symbol,
            orb: Number(orb.toFixed(1)),
            aspect: asp
          });
          break;
        }
      }
    }
  }
  aspects.sort((x, y) => x.orb - y.orb);

  return { placements, aspects: aspects.slice(0, 6) };
}

function getEnglishPronouns(gender) {
  if (gender === "female") {
    return { subj: "she", Subj: "She", obj: "her", poss: "her", Poss: "Her", refl: "herself" };
  }
  return { subj: "he", Subj: "He", obj: "him", poss: "his", Poss: "His", refl: "himself" };
}

function applyEnglishGender(text, name, gender) {
  const g = getEnglishPronouns(gender);
  return String(text || "")
    .replace(/\bYour\b/g, `${name}'s`)
    .replace(/\byour\b/g, g.poss)
    .replace(/\bYou are\b/g, `${name} is`)
    .replace(/\byou are\b/g, `${g.subj} is`)
    .replace(/\bYou have\b/g, `${name} has`)
    .replace(/\byou have\b/g, `${g.subj} has`)
    .replace(/\bYou\b/g, name)
    .replace(/\byou\b/g, g.obj)
    .replace(/\btheir\b/g, g.poss)
    .replace(/\bTheir\b/g, g.Poss)
    .replace(/\bthem\b/g, g.obj)
    .replace(/\bthey\b/g, g.subj)
    .replace(/\bThey\b/g, g.Subj)
    .replace(/\bthemselves\b/g, g.refl)
    .replace(new RegExp(`\\b${g.subj} are\\b`, "gi"), `${g.subj} is`)
    .replace(new RegExp(`\\b${g.subj} have\\b`, "gi"), `${g.subj} has`)
    .replace(new RegExp(`\\b${g.subj} do\\b`, "gi"), `${g.subj} does`)
    .replace(new RegExp(`\\b${g.subj} feel\\b`, "gi"), `${g.subj} feels`)
    .replace(new RegExp(`\\b${g.subj} give\\b`, "gi"), `${g.subj} gives`)
    .replace(new RegExp(`\\b${g.subj} share\\b`, "gi"), `${g.subj} shares`)
    .replace(new RegExp(`\\b${g.subj} receive\\b`, "gi"), `${g.subj} receives`);
}

/**
 * Cleanly adapts masculine third-person Arabic profile sentences to feminine when gender === "female".
 */
function adaptArabicGender(text, gender) {
  if (gender !== "female") return String(text || "");
  let s = String(text || "");
  const rules = [
    // Exact common phrases first
    ["معه", "معها"], ["عليه", "عليها"], ["له ", "لها "], ["به ", "بها "], ["إليه", "إليها"],
    ["لديه", "لديها"], ["منه", "منها"], ["فيه", "فيها"], ["فإنه", "فإنها"], ["بأنه", "بأنها"],
    ["لكنّه", "لكنّها"], ["لكنه", "لكنها"], ["من حوله", "من حولها"], ["بجانبه", "بجانبها"],
    ["في حضوره", "في حضورها"], ["دائرته القريبة", "دائرتها القريبة"],
    // Possessive nouns
    ["شخصيته", "شخصيتها"], ["حياته", "حياتها"], ["أفكاره", "أفكارها"], ["مهاراته", "مهاراتها"],
    ["أساليبه", "أساليبها"], ["بيئته", "بيئتها"], ["شغفه", "شغفها"], ["حماسه", "حماسها"],
    ["وضوحه", "وضوحها"], ["أصالته", "أصالتها"], ["حدسه", "حدسها"], ["عاداته", "عاداتها"],
    ["كلمته", "كلمتها"], ["نضجه", "نضجها"], ["تحمله", "تحملها"], ["نزاهته", "نزاهتها"],
    ["إرادته", "إرادتها"], ["صراحته", "صراحتها"], ["حريته", "حريتها"], ["ثقته", "ثقتها"],
    ["عفويته", "عفويتها"], ["عقله", "عقلها"], ["بطبيعته", "بطبيعتها"], ["قيمه", "قيمها"],
    ["بوصلته", "بوصلتها"], ["إبداعه", "إبداعها"], ["موهبته", "موهبتها"], ["قدرته", "قدرتها"],
    ["روحه", "روحها"], ["بديهته", "بديهتها"], ["مرونته", "مرونتها"], ["وتيرته", "وتيرتها"],
    ["ولائه", "ولائها"], ["دعمه", "دعمها"], ["مشاعره", "مشاعرها"], ["خصوصيته", "خصوصيتها"],
    ["بيته", "بيتها"], ["أسرته", "أسرتها"], ["رعايته", "رعايتها"], ["وفائه", "وفائها"],
    ["اهتمامه", "اهتمامها"], ["ذكرياته", "ذكرياتها"], ["جهوده", "جهودها"], ["أسلوبه", "أسلوبها"],
    ["كرمه", "كرمها"], ["فخره", "فخرها"], ["إنجازاته", "إنجازاتها"], ["وقته", "وقتها"],
    ["جهده", "جهدها"], ["اقتراحاته", "اقتراحاتها"], ["هدفه", "هدفها"], ["ملاحظاته", "ملاحظاتها"],
    ["رغباته", "رغباتها"], ["لطفه", "لطفها"], ["استعداده", "استعدادها"], ["وفاءه", "وفاءها"],
    ["عزيمته", "عزيمتها"], ["شؤونه", "شؤونها"], ["استقلاليته", "استقلاليتها"], ["تفاؤله", "تفاؤلها"],
    ["حكمته", "حكمتها"], ["موثوقيته", "موثوقيتها"], ["رؤيته", "رؤيتها"], ["خبرته", "خبرتها"],
    ["مكانته", "مكانتها"], ["اعتماديته", "اعتماديتها"], ["تفرده", "تفردها"], ["ذكاءه", "ذكاءها"],
    ["نظرته", "نظرتها"], ["مساحته", "مساحتها"], ["قوته", "قوتها"], ["حاجته", "حاجتها"],
    ["تعاطفه", "تعاطفها"], ["رؤاه", "رؤاها"], ["طيبته", "طيبتها"], ["خطواته", "خطواتها"],
    ["حركته", "حركتها"], ["فكرته", "فكرتها"], ["مظهره", "مظهرها"], ["سمعته", "سمعتها"],
    ["قراراته", "قراراتها"], ["فريقه", "فريقها"], ["أصدقائه", "أصدقائها"], ["حدوده", "حدودها"],
    ["قدراته", "قدراتها"], ["جانبه", "جانبها"], ["طموحه", "طموحها"], ["ميزته", "ميزتها"],
    ["فضوله", "فضولها"], ["انطلاقته", "انطلاقتها"], ["سعادته", "سعادتها"], ["روتينه", "روتينها"],
    ["طاقته", "طاقتها"], ["برجه", "برجها"], ["بذاته", "بذاتها"], ["المفضل لديه", "المفضل لديها"],
    ["أفضل ما فيه", "أفضل ما فيها"],
    // Verbs (3rd person masc -> fem)
    ["ينتمي ", "تنتمي "], ["يميل ", "تميل "], ["يُعرف ", "تُعرف "], ["يمنح ", "تمنح "],
    ["يبدأ ", "تبدأ "], ["يحول ", "تحول "], ["يثق ", "تثق "], ["يرفع ", "ترفع "],
    ["يعد ", "تعد "], ["سيُنجزه", "ستُنجزه"], ["يتقن ", "تتقن "], ["يمتلك ", "تمتلك "],
    ["يبقى متزناً", "تبقى متزنة"], ["يجيد ", "تجيد "], ["يبني ", "تبني "], ["يفهم ", "تفهم "],
    ["يتعامل ", "تتعامل "], ["يعبّر ", "تعبّر "], ["يتأقلم ", "تتأقلم "], ["يجمع ", "تجمع "],
    ["يقرأ ", "تقرأ "], ["يقف ", "تقف "], ["يقدّر ", "تقدّر "], ["يضيف ", "تضيف "],
    ["يعطي ", "تعطي "], ["يفرح ", "تفرح "], ["يحوّل ", "تحوّل "], ["يلاحظ ", "تلاحظ "],
    ["يعيد ", "تعيد "], ["يحب ", "تحب "], ["يقدم ", "تقدم "], ["يزن ", "تزن "],
    ["ينحاز ", "تنحاز "], ["يقرّب ", "تقرّب "], ["يهدئ ", "تهدئ "], ["يتألق ", "تتألق "],
    ["يرى ", "ترى "], ["يحدد ", "تحدد "], ["يربط ", "تربط "], ["يواصل ", "تواصل "],
    ["يخطط ", "تخطط "], ["يركز ", "تركز "], ["يبتكر ", "تبتكر "], ["يلتقط ", "تلتقط "],
    ["يهتم ", "تهتم "], ["يفكر ", "تفكر "], ["يمزج ", "تمزج "], ["يجلب ", "تجلب "],
    ["يعيش ", "تعيش "], ["ينجذب ", "تنجذب "], ["يجد ", "تجد "], ["يتمتع ", "تتمتع "],
    ["يضع ", "تضع "], ["يندفع ", "تندفع "], ["يزيل ", "تزيل "], ["يحقق ", "تحقق "],
    ["يطمح ", "تطمح "], ["يُظهر ", "تُظهر "], ["لا يتراجع", "لا تتراجع"], ["ينظر ", "تنظر "],
    ["يلتزم ", "تلتزم "], ["يخوض ", "تخوض "], ["يتجاوز ", "تتجاوز "], ["ليصنع ", "لتصنع "],
    ["يحتاجه ", "تحتاجه "], ["يفضله ", "تفضله "], ["يشغله ", "يشغلها "], ["لا يتوقف ", "لا تتوقف "],
    ["يستطيع ", "تستطيع "], ["يعتني ", "تعتني "], ["يبذله", "تبذله"], ["يقدمه", "تقدمه"],
    ["بناها", "بنتها"], ["يعطي فيها", "تعطي فيها"], ["يأخذون", "تأخذ"],
    // Imperative object suffixes (شاركه -> شاركها)
    ["شاركه ", "شاركها "], ["امنحه ", "امنحها "], ["اشكره ", "اشكرها "], ["شجعه ", "شجعها "],
    ["أشركه ", "أشركها "], ["بادله ", "بادلها "], ["ذكّره ", "ذكّرها "], ["سانده ", "ساندها "],
    ["يكسبه ", "يكسبها "], ["استعجاله", "استعجالها"], ["انتقاده أو إحراجه", "انتقادها أو إحراجها"],
    ["إعطائه", "إعطائها"], ["إجباره", "إجبارها"], ["إغراقه", "إغراقها"], ["وضعه في", "وضعها في"],
    ["إبقائه", "إبقائها"], ["تقييده", "تقييدها"], ["قولبته", "قولبتها"], ["مبادلته", "مبادلتها"],
    ["حرمانه", "حرمانها"], ["تحفزه وتوقظ", "تحفزها وتوقظ"], ["تزيده صلابة", "تزيدها صلابة"],
    ["يمنحه توازناً", "يمنحها توازناً"], ["يمنحها", "يمنحها"], ["يشعر بالأمان", "تشعر بالأمان"],
    ["يبادر بالمشاركة", "تبادر بالمشاركة"], ["يبادر", "تبادر"],
    ["لا يتوقف فيه", "لا تتوقف فيه"], ["التعامل معه", "التعامل معها"]
  ];
  for (const [m, f] of rules) {
    s = s.split(m).join(f);
  }
  return s;
}

function buildPlanetMergeAndExample(p, name, lang, gender) {
  const houseCtx = p.house[lang].exampleContext;
  const houseShort = p.house[lang].short;
  const signName = p.sign[lang].name;
  const g = getEnglishPronouns(gender);

  if (lang === "en") {
    const ctx = applyEnglishGender(houseCtx, name, gender);
    const templates = {
      Mercury: {
        merge: `Merging Mercury's curiosity with the ${p.house.en.label} (${houseShort}) means ${name}'s mind naturally lights up around ${p.house.en.external}. ${g.Subj} loves learning how these areas work and sharing insights with others.`,
        example: `Illustrative example: If someone starts a conversation about ${ctx}, ${name} immediately engages with genuine curiosity, thoughtful questions, and practical ideas.`
      },
      Venus: {
        merge: `Merging Venus's sense of enjoyment with the ${p.house.en.label} (${houseShort}) shows that ${name} finds lasting happiness and daily pleasure in ${p.house.en.external}.`,
        example: `Illustrative example: Making regular time for ${ctx} acts as an instant mood booster and helps ${g.obj} feel appreciated and energized.`
      },
      Mars: {
        merge: `Merging Mars's unstoppable drive with the ${p.house.en.label} (${houseShort}) gives ${name} fierce determination and clear personal boundaries around ${p.house.en.external}. When inspired here, ${g.subj} moves forward relentlessly and clears every obstacle.`,
        example: `Illustrative example: When pursuing goals related to ${ctx}, ${name} refuses to quit — and naturally resists anyone trying to limit or micromanage ${g.poss} freedom in this area.`
      },
      Jupiter: {
        merge: `Merging Jupiter's expansive vision with the ${p.house.en.label} (${houseShort}) gives ${name} a wide, optimistic outlook toward ${p.house.en.external}, spotting promising possibilities where others see limits.`,
        example: `Illustrative example: When facing a challenge in ${ctx}, ${name} naturally zooms out to discover a bigger opportunity for growth and improvement.`
      },
      Saturn: {
        merge: `Merging Saturn's steady commitment with the ${p.house.en.label} (${houseShort}) builds deep loyalty, reliability, and mature follow-through in ${p.house.en.external}.`,
        example: `Illustrative example: Once ${name} commits to people or goals connected with ${ctx}, others can rely on ${g.poss} steady patience and dedication over the long term.`
      },
      Uranus: {
        merge: `Merging Uranus's liberating originality with the ${p.house.en.label} (${houseShort}) brings fresh reinvention and creative breakthroughs to ${p.house.en.external} across different seasons of life.`,
        example: `Illustrative example: Over time, ${name} may enjoy exciting fresh chapters or unconventional upgrades in ${ctx}, turning change into creative renewal.`
      },
      Neptune: {
        merge: `Merging Neptune's calm acceptance with the ${p.house.en.label} (${houseShort}) gives ${name} remarkable grace and adaptability whenever unexpected twists appear in ${p.house.en.external}.`,
        example: `Illustrative example: Even if sudden surprises reshape plans around ${ctx}, ${name} adapts smoothly with faith, calm perspective, and creative flexibility.`
      },
      Pluto: {
        merge: `Merging Pluto's transformative clarity with the ${p.house.en.label} (${houseShort}) empowers ${name} to embrace honest renewal and profound growth whenever ${p.house.en.external} calls for a new chapter.`,
        example: `Illustrative example: When honesty or deep change is needed in ${ctx}, ${name} steps past surface distractions and transforms the situation with clarity and courage.`
      }
    };
    return templates[p.planetKey];
  }

  const ctxAr = adaptArabicGender(houseCtx, gender);
  const templatesAr = {
    Mercury: {
      merge: `دمج فضول عطارد مع ${p.house.ar.label} (${houseShort}) يعني أن ذهن ${name} يتألق تلقائياً في مواضيع: ${p.house.ar.external}، مع شغف مستمر بالتعلم وتبادل المعرفة فيها.`,
      example: `مثال توضيحي (للفهم وليس حرفياً): إذا فتح أحدهم حديثاً مع ${name} حول ${ctxAr}، فسيلاحظ تفاعلاً فورياً وحماساً واضحاً لتبادل الأفكار والخبرات.`
    },
    Venus: {
      merge: adaptArabicGender(`دمج طاقة الاستمتاع في الزهرة مع ${p.house.ar.label} (${houseShort}) يوضح أن مصدر سعادة ${name} وروتينه الممتع يرتبط بـ: ${p.house.ar.external}.`, gender),
      example: `مثال توضيحي (للفهم وليس حرفياً): تخصيص وقت منتظم لـ ${ctxAr} يمنح ${name} سعادة متجددة وشعوراً عميقاً بالتقدير والراحة.`
    },
    Mars: {
      merge: `دمج اندفاع المريخ مع ${p.house.ar.label} (${houseShort}) يمنح ${name} قوة إصرار لا تتوقف وحدوداً واضحة في كل ما يخص: ${p.house.ar.external}، مع قدرة عالية على إزالة أي عائق لتحقيق الهدف بطابع برج ${signName}.`,
      example: adaptArabicGender(`مثال توضيحي (للفهم وليس حرفياً): عندما يتعلق الأمر بـ ${ctxAr}، يُظهر ${name} تصميماً قوياً لا يتراجع — ومن الأفضل دائماً احترام هذه المساحة وعدم محاولة التحكم فيها.`, gender)
    },
    Jupiter: {
      merge: `دمج اتساع نظرة المشتري مع ${p.house.ar.label} (${houseShort}) يمنح ${name} رؤية متفائلة وواسعة تلتقط فرص التطور في: ${p.house.ar.external}.`,
      example: adaptArabicGender(`مثال توضيحي (للفهم وليس حرفياً): عند مواجهة موقف يتعلق بـ ${ctxAr}، ينظر ${name} إلى الصورة الأكبر ويرى إمكانيات نمو وتطوير قد لا يلاحظها الآخرون.`, gender)
    },
    Saturn: {
      merge: `دمج التزام زحل ومثابرته مع ${p.house.ar.label} (${houseShort}) يبني لدى ${name} وفاءً ثابتاً ومسؤولية ناضجة طويلة الأمد في: ${p.house.ar.external}.`,
      example: adaptArabicGender(`مثال توضيحي (للفهم وليس حرفياً): حين يلتزم ${name} في جانب ${ctxAr}، يجد من حوله إخلاصاً ومثابرة يمكن الاعتماد عليهما لسنوات.`, gender)
    },
    Uranus: {
      merge: `دمج طاقة التجديد في أورانوس مع ${p.house.ar.label} (${houseShort}) يفتح الباب أمام ${name} لتحولات إبداعية وتطورات غير تقليدية ومتجددة في: ${p.house.ar.external}.`,
      example: adaptArabicGender(`مثال توضيحي (للفهم وليس حرفياً): عبر مراحل الحياة، قد يخوض ${name} تجارب متجددة وملهمة في ${ctxAr} تمنحه حرية وتنوعاً إبداعياً.`, gender)
    },
    Neptune: {
      merge: `دمج قبول نبتون الهادئ مع ${p.house.ar.label} (${houseShort}) يمنح ${name} مرونة جميلة وقدرة لافتة على التأقلم مع المفاجآت والمتغيرات في: ${p.house.ar.external}.`,
      example: adaptArabicGender(`مثال توضيحي (للفهم وليس حرفياً): حتى لو تغيرت الخطط فجأة في مجال ${ctxAr}، يتعامل ${name} مع الموقف بقبول هادئ وقدرة رائعة على التكيف.`, gender)
    },
    Pluto: {
      merge: `دمج قوة التحول والوضوح في بلوتو مع ${p.house.ar.label} (${houseShort}) يمنح ${name} شجاعة للشفافية والتجدد العميق في: ${p.house.ar.external}.`,
      example: adaptArabicGender(`مثال توضيحي (للفهم وليس حرفياً): عند الحاجة إلى الصراحة والوضوح التام في ${ctxAr}، يتجاوز ${name} السطحيات ليصنع بداية جديدة أقوى وأكثر صدقاً.`, gender)
    }
  };
  return templatesAr[p.planetKey];
}

function buildReport(name, birthDate, city, chart, lang, gender) {
  const g = getEnglishPronouns(gender);
  const byKey = Object.fromEntries(chart.placements.map((p) => [p.planetKey, p]));
  const sun = byKey.Sun;
  const moon = byKey.Moon;
  const mercury = byKey.Mercury;
  const venus = byKey.Venus;
  const mars = byKey.Mars;
  const jupiter = byKey.Jupiter;
  const saturn = byKey.Saturn;
  const orderedRest = ["Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"].map((k) => byKey[k]);

  const zodiacEmblemSvg = generateZodiacEmblemSvg(sun.sign, lang);
  const natalWheelSvg = generateNatalWheelSvg(chart, lang);

  const planets = chart.placements.map((p) => ({
    planetKey: p.planetKey,
    planet: p.planet[lang].name,
    symbol: p.planetSymbol,
    color: p.color,
    tier: p.tier,
    signKey: p.signKey,
    sign: p.sign[lang].name,
    signSymbol: p.signSymbol,
    degree: `${p.degreeInSign}°`,
    houseNumber: p.houseNumber,
    houseLabel: p.house[lang].label
  }));

  if (lang === "en") {
    const fix = (txt) => applyEnglishGender(txt, name, gender);
    const zodiacOverview = {
      title: `Character Profile Overview: ${name} — ${sun.sign.en.name}`,
      dateNote: `${sun.sign.en.dates} (Note: calendar dates shift slightly by year — entering the full birth date and city confirms ${name}'s true sign accurately.)`,
      element: sun.sign.en.element,
      modality: sun.sign.en.modality,
      ruler: sun.sign.en.ruler,
      naturalHouse: `${sun.house.en.label} (${sun.house.en.short})`,
      nameMeaning: sun.sign.en.nameMeaning,
      overview: fix(sun.sign.en.overview),
      strengths: sun.sign.en.strengths.map(fix),
      uniqueGift: fix(sun.sign.en.uniqueGift),
      balancingSign: `${sun.sign.en.balancingSign} — helps balance and bring out ${name}'s best energy (not a strict requirement, simply a natural counterbalance).`,
      harmoniousSigns: sun.sign.en.harmoniousSigns
    };

    const coreCharacters = {
      title: `${name}'s Two Main Personalities: Sun & Moon`,
      explanation: `In every character reading, the Sun and Moon form the two foundational pillars. The Sun shows ${name}'s Outer Personality seen by everyone (friends, colleagues, and social circles), while the Moon reveals ${name}'s Inner Personality seen mainly by close family and loved ones. Note: All examples below are illustrative to make each energy state easy to recognize — not exact predictions.`,
      sun: {
        roleTitle: `Outer Personality — Sun in ${sun.sign.en.name} (${sun.house.en.label})`,
        whoSees: "Visible to everyone in daily social and work life.",
        meaning: `${fix(sun.planet.en.attitude)}. Placed in ${sun.sign.en.name} (${sun.house.en.label}: ${sun.house.en.short}).`,
        balanced: { label: "Balanced Energy (Where True Power Shines)", traits: sun.sign.en.balanced, example: `Illustrative example: ${fix(sun.sign.en.examples.balanced)}` },
        high: { label: "Very High Energy (When Pushed Too Fast)", traits: fix(sun.sign.en.over), example: `Illustrative example: ${fix(sun.sign.en.examples.over)}` },
        low: { label: "Very Low Energy (When Drained or Uninspired)", traits: fix(sun.sign.en.under), example: `Illustrative example: ${fix(sun.sign.en.examples.under)}` }
      },
      moon: {
        roleTitle: `Inner Personality — Moon in ${moon.sign.en.name} (${moon.house.en.label})`,
        whoSees: "Seen mainly by close family, partners, and inner-circle loved ones.",
        meaning: `${fix(moon.planet.en.attitude)}. Placed in ${moon.sign.en.name} (${moon.house.en.label}: ${moon.house.en.short}).`,
        balanced: { label: "Balanced Energy (Emotional Strength & Peace)", traits: moon.sign.en.balanced, example: `Illustrative example: ${fix(moon.sign.en.examples.balanced)}` },
        high: { label: "Very High Energy (When Emotions Run Extra Intense)", traits: fix(moon.sign.en.over), example: `Illustrative example: ${fix(moon.sign.en.examples.over)}` },
        low: { label: "Very Low Energy (When Needing Quiet Recharge)", traits: fix(moon.sign.en.under), example: `Illustrative example: ${fix(moon.sign.en.examples.under)}` }
      }
    };

    const planetByPlanet = {
      title: "Planet-by-Planet Breakdown (Strongest → Lowest Impact)",
      orderExplanation: "Planets are ordered from strongest everyday visibility to deepest long-term influence. The first three personal planets (Mercury, Venus, and Mars) shape daily conversations, enjoyment, and drive immediately; Jupiter and Saturn shape growth and long-term loyalty; Uranus, Neptune, and Pluto work quietly over broader life chapters. Every example is illustrative to clarify how each Planet and House blend together.",
      items: orderedRest.map((p, idx) => {
        const merged = buildPlanetMergeAndExample(p, name, "en", gender);
        const strengthLabel = idx < 3 ? "High Everyday Impact" : idx < 5 ? "Medium Long-Term Impact" : "Deeper Life-Chapter Impact";
        return {
          order: idx + 1,
          planetKey: p.planetKey,
          symbol: p.planetSymbol,
          color: p.color,
          strengthLabel,
          placement: `${p.planet.en.name} in ${p.sign.en.name} — ${p.house.en.label} (${p.degreeInSign}°)`,
          planetAttitude: fix(p.planet.en.attitude),
          houseMeaning: `${p.house.en.label} (${p.house.en.short}): ${fix(p.house.en.summary)}.`,
          mergedExplanation: merged.merge,
          example: merged.example
        };
      })
    };

    const summaries = {
      title: `${name}'s Complete Character Summary`,
      uniqueFeatures: [
        `Balanced Outer & Inner Presence: Blends an outward nature that is ${sun.sign.en.balanced.split(", ").slice(0, 3).join(", ")} with a private inner world that is ${moon.sign.en.balanced.split(", ").slice(0, 3).join(", ")}.`,
        `Mind & Joy Alignment: Naturally curious about ${mercury.house.en.short.toLowerCase()} while drawing everyday happiness from ${venus.house.en.short.toLowerCase()}.`,
        `Vision Paired With Loyalty: Sees expansive possibilities in ${jupiter.house.en.short.toLowerCase()} and follows through with steady dedication in ${saturn.house.en.short.toLowerCase()}.`,
        `Signature Gift: ${fix(sun.sign.en.uniqueGift)}`
      ],
      strengths: [
        ...sun.sign.en.strengths.slice(0, 3).map(fix),
        `Deep Inner Care: Brings ${moon.sign.en.balanced.split(", ").slice(0, 4).join(", ")} energy to close relationships and family life.`,
        `Steady Reliability: Builds durable trust and long-term consistency around ${saturn.house.en.short.toLowerCase()}.`
      ],
      minimizeOrBalance: [
        `Pace high-energy moments gently: pause and breathe whenever ${fix(sun.sign.en.over)} starts to appear.`,
        `Protect quiet recharge time so inner energy stays vibrant rather than slipping into ${fix(moon.sign.en.under)}.`,
        `Create healthy balance by weaving in ${HOUSES[sun.house.balancedBy].en.short.toLowerCase()} alongside everyday goals.`
      ],
      whereYouNeverStop: {
        title: `Where ${name} Never Stops`,
        description: `${name}'s unstoppable drive centers on ${mars.house.en.short.toLowerCase()}. Whenever ${g.subj} sets a goal around ${mars.house.en.external}, ${g.subj} pushes past every obstacle with relentless courage and determination until victory is achieved.`
      }
    };

    const dosAndDonts = {
      title: `Action Lists for Interacting With ${name}`,
      dosTitle: `Things to Do With ${name}`,
      dontsTitle: `Things to Avoid With ${name}`,
      dos: [
        ...sun.sign.en.dos.map(fix),
        `Start engaging conversations with ${name} about ${mercury.house.en.short.toLowerCase()}.`,
        `Respect ${name}'s autonomy and personal space around ${mars.house.en.short.toLowerCase()}.`
      ],
      donts: [
        ...sun.sign.en.donts.map(fix),
        `Avoid trying to control or restrict ${name}'s choices regarding ${mars.house.en.external}.`
      ]
    };

    const howToDeal = {
      title: `Complete Guide: How to Deal With ${name}`,
      items: [
        { label: `What ${name} Needs`, text: `Room to express outward strengths (${sun.sign.en.balanced.split(", ").slice(0, 3).join(", ")}) paired with calm emotional safety for ${g.poss} inner world (${moon.house.en.internal.split(", ").slice(0, 3).join(", ")}).` },
        { label: `What ${name} Prefers`, text: `Warm, enjoyable moments centered on ${venus.house.en.external} alongside stimulating conversations about ${mercury.house.en.external}.` },
        { label: `How to Help ${name}`, text: `Encourage ${g.poss} big vision in ${jupiter.house.en.short.toLowerCase()} and offer gentle grounding whenever daily energy runs too fast or feels drained.` },
        { label: `How to Gain ${name}'s Trust`, text: `Show sincere curiosity about ${mercury.house.en.short.toLowerCase()}, stay consistent with commitments around ${saturn.house.en.short.toLowerCase()}, and honor both ${g.poss} public ambitions and private heart.` },
        { label: `How to Avoid Losing ${name}`, text: `Respect ${g.poss} firm boundaries around ${mars.house.en.external} — never try to control this area — and steer clear of ${fix(sun.sign.en.donts[0]).toLowerCase().replace(/^avoid\s+/i, "")}` },
        { label: `How to Make Progress With ${name}`, text: `Combine inspiring possibilities in ${jupiter.house.en.short.toLowerCase()} with clear, steady commitments in ${saturn.house.en.short.toLowerCase()} and celebrate milestones openly.` },
        { label: `How to Unlock ${name}'s Strengths & Full Power`, text: `Invite ${g.poss} signature gift (${sun.sign.en.uniqueGift.split("—")[0].trim()}), spark curiosity around ${mercury.house.en.short.toLowerCase()}, and back ${g.poss} unstoppable momentum in ${mars.house.en.short.toLowerCase()}.` }
      ]
    };

    const suggestedQuestions = [
      `Why does ${name} sometimes get impatient or overwhelmed during long discussions, and how can I adjust?`,
      `What practical habits help ${name} stay balanced around ${sun.house.en.short.toLowerCase()} and ${moon.house.en.short.toLowerCase()}?`,
      `How can I respect ${name}'s boundaries around ${mars.house.en.short.toLowerCase()} during a disagreement?`,
      (byKey.Uranus.houseNumber === 10 || byKey.Neptune.houseNumber === 10)
        ? `How can I best support ${name} through evolving career chapters and long-term stability?`
        : `How can I spark ${name}'s natural enthusiasm around ${mercury.house.en.short.toLowerCase()} and ${jupiter.house.en.short.toLowerCase()}?`
    ];

    return {
      language: "en",
      dir: "ltr",
      gender,
      subject: { name, gender: gender === "female" ? "Female" : "Male", birthDate, city: city || "Not specified", birthTime: "Unknown (Local Noon · Natural Houses 1–12)" },
      zodiacEmblemSvg,
      natalWheelSvg,
      planets,
      zodiacOverview,
      coreCharacters,
      planetByPlanet,
      summaries,
      dosAndDonts,
      howToDeal,
      suggestedQuestions
    };
  }

  // Arabic Character Profile (100% fluent third-person masculine or feminine!)
  const arG = (txt) => adaptArabicGender(txt, gender);

  const zodiacOverview = {
    title: `نظرة عامة على شخصية ${name} — برج ${sun.sign.ar.name}`,
    dateNote: `${sun.sign.ar.dates} (ملاحظة: التواريخ تختلف قليلاً من سنة لأخرى، وتاريخ الميلاد الكامل مع المدينة يؤكد برج ${name} بدقة.)`,
    element: sun.sign.ar.element,
    modality: sun.sign.ar.modality,
    ruler: sun.sign.ar.ruler,
    naturalHouse: `${sun.house.ar.label} (${sun.house.ar.short})`,
    nameMeaning: sun.sign.ar.nameMeaning,
    overview: arG(`ينتمي ${name} إلى برج ${sun.sign.ar.name}، ويميل بطبعه نحو ${sun.sign.ar.theme}. وفي حياته اليومية يُعرف بصفات ${sun.sign.ar.balanced}، كما يمنح من حوله حضوراً إيجابياً ومميزاً.`),
    strengths: sun.sign.ar.strengths.map(arG),
    uniqueGift: arG(sun.sign.ar.uniqueGift),
    balancingSign: arG(`${sun.sign.ar.balancingSign} — يساعد على توازن طاقة ${name} واستخراج أفضل ما في شخصيته (ليس شرطاً أن يكون المفضل لديه لكنه يمنحه توازناً طبيعياً).`),
    harmoniousSigns: sun.sign.ar.harmoniousSigns
  };

  const coreCharacters = {
    title: `الشخصيتان الرئيسيتان لـ ${name}: الشمس والقمر`,
    explanation: `في قراءة شخصية ${name}، يشكل كوكبا الشمس والقمر الأساس الرئيسي: الشمس تعبّر عن الشخصية الخارجية الظاهرة للجميع وزملاء العمل والأصدقاء، بينما يعبّر القمر عن الشخصية الداخلية التي لا يلاحظها إلا المقربون وأفراد المنزل. ملاحظة: الأمثلة أدناه هي أمثلة توضيحية لتقريب الفهم وليست أحكاماً حرفية.`,
    sun: {
      roleTitle: `الشخصية الخارجية — الشمس في برج ${sun.sign.ar.name} (${sun.house.ar.label})`,
      whoSees: "تظهر للجميع في المحيط الخارجي والأصدقاء وبيئة العمل.",
      meaning: `${sun.planet.ar.attitude}. وموقعها في برج ${sun.sign.ar.name} (${sun.house.ar.label}: ${sun.house.ar.short}).`,
      balanced: { label: "عندما تكون الطاقة متزنة (مصدر القوة الحقيقي)", traits: sun.sign.ar.balanced, example: `مثال توضيحي: ${sun.sign.ar.examples.balanced}` },
      high: { label: "عندما ترتفع الطاقة جداً (مبالغ فيه)", traits: sun.sign.ar.over, example: `مثال توضيحي: ${sun.sign.ar.examples.over}` },
      low: { label: "عندما تنخفض الطاقة جداً (محبط / خامل)", traits: sun.sign.ar.under, example: `مثال توضيحي: ${sun.sign.ar.examples.under}` }
    },
    moon: {
      roleTitle: `الشخصية الداخلية — القمر في برج ${moon.sign.ar.name} (${moon.house.ar.label})`,
      whoSees: "تظهر بشكل أساسي للمقربين جداً وأفراد المنزل.",
      meaning: `${moon.planet.ar.attitude}. وموقعه في برج ${moon.sign.ar.name} (${moon.house.ar.label}: ${moon.house.ar.short}).`,
      balanced: { label: "عندما تكون الطاقة متزنة (القوة الداخلية والسلام)", traits: moon.sign.ar.balanced, example: `مثال توضيحي: ${moon.sign.ar.examples.balanced}` },
      high: { label: "عندما ترتفع الطاقة جداً (مبالغ فيه)", traits: moon.sign.ar.over, example: `مثال توضيحي: ${moon.sign.ar.examples.over}` },
      low: { label: "عندما تنخفض الطاقة جداً (يحتاج إلى شحن وهدوء)", traits: moon.sign.ar.under, example: `مثال توضيحي: ${moon.sign.ar.examples.under}` }
    }
  };

  const planetByPlanet = {
    title: "قراءة الكواكب واحداً تلو الآخر (من الأقوى تأثيراً إلى الأعمق)",
    orderExplanation: "تم ترتيب الكواكب من الأقوى والأكثر وضوحاً في الحياة اليومية إلى الأعمق تأثيراً على المدى الطويل: أول ثلاثة كواكب (عطارد، الزهرة، المريخ) تؤثر بوضوح يومي كبير، ثم المشتري وزحل للتطور والالتزام، ثم أورانوس ونبتون وبلوتو للتحولات العميقة عبر مراحل الحياة. جميع الأمثلة للتوضيح وتقريب الفهم.",
    items: orderedRest.map((p, idx) => {
      const merged = buildPlanetMergeAndExample(p, name, "ar", gender);
      const strengthLabel = idx < 3 ? "تأثير يومي قوي جداً" : idx < 5 ? "تأثير متوسط وطويل المدى" : "تأثير عميق عبر مراحل الحياة";
      return {
        order: idx + 1,
        planetKey: p.planetKey,
        symbol: p.planetSymbol,
        color: p.color,
        strengthLabel,
        placement: `كوكب ${p.planet.ar.name} في برج ${p.sign.ar.name} — ${p.house.ar.label} (${p.degreeInSign}°)`,
        planetAttitude: p.planet.ar.attitude,
        houseMeaning: `${p.house.ar.label} (${p.house.ar.short}): ${p.house.ar.summary}.`,
        mergedExplanation: merged.merge,
        example: merged.example
      };
    })
  };

  const summaries = {
    title: `ملخص شخصية ${name} الشامل`,
    uniqueFeatures: [
      arG(`حضور متكامل بين الخارج والداخل: يجمع ${name} بين شخصية خارجية تتسم بـ (${sun.sign.ar.balanced}) وعالم داخلي دافئ يتسم بـ (${moon.sign.ar.balanced}).`),
      arG(`تناغم الفكر والمتعة: ينجذب ذهن ${name} تلقائياً نحو ${mercury.house.ar.short} بينما يجد سعادته اليومية في ${venus.house.ar.short}.`),
      arG(`رؤية واسعة مع التزام حقيقي: يرى فرصاً كبيرة في ${jupiter.house.ar.short} ويتمتع بثبات ووفاء طويل الأمد في ${saturn.house.ar.short}.`),
      arG(`الميزة الفريدة: ${sun.sign.ar.uniqueGift}`)
    ],
    strengths: [
      ...sun.sign.ar.strengths.slice(0, 3).map(arG),
      arG(`عمق إنساني للمقربين: يمنح دائرته القريبة طاقة ${moon.sign.ar.balanced}.`),
      arG(`الالتزام والموثوقية: يبني ثقة راسخة ومثابرة مستمرة في مجال ${saturn.house.ar.short}.`)
    ],
    minimizeOrBalance: [
      `تهدئة الإيقاع عند ارتفاع الطاقة: يُنصح بالاستراحة القصيرة حين تظهر بوادر (${sun.sign.ar.over}).`,
      `الحفاظ على الشحن الداخلي: منح النفس أوقات هدوء منتظمة لتجنب الهبوط نحو (${moon.sign.ar.under}).`,
      `تعزيز التوازن الحياتي بالاهتمام بجانب ${HOUSES[sun.house.balancedBy].ar.short} إلى جانب الأهداف اليومية.`
    ],
    whereYouNeverStop: {
      title: arG(`المجال الذي لا يتوقف فيه ${name} أبداً`),
      description: arG(`تتركز طاقة الإصرار القوية لدى ${name} في مجال ${mars.house.ar.short}. عندما يضع ${name} هدفاً يتعلق بـ (${mars.house.ar.external}) فإنه يندفع بعزيمة عالية ويزيل جميع العوائق دون توقف حتى يحقق ما يطمح إليه.`)
    }
  };

  const dosAndDonts = {
    title: `دليل التعامل السريع مع ${name}`,
    dosTitle: `أشياء يُفضَّل فعلها مع ${name}`,
    dontsTitle: `أشياء يجب تجنّبها مع ${name}`,
    dos: [
      ...sun.sign.ar.dos.map(arG),
      arG(`فتح حوارات ثرية مع ${name} حول ${mercury.house.ar.short}.`),
      arG(`احترام حرية ${name} واستقلاليته التامة في كل ما يخص ${mars.house.ar.short}.`)
    ],
    donts: [
      ...sun.sign.ar.donts.map(arG),
      arG(`تجنب محاولة التحكم أو التضييق على قرارات ${name} في كل ما يتعلق بمجال ${mars.house.ar.short}.`)
    ]
  };

  const howToDeal = {
    title: `الدليل الشامل: كيف تتعامل مع ${name}`,
    items: [
      { label: arG(`ما الذي يحتاجه ${name}`), text: arG(`مساحة واضحة لإبراز قدراته الخارجية (${sun.sign.ar.balanced}) إلى جانب بيئة آمنة وهادئة تحتضن جانبه الداخلي (${moon.house.ar.internal}).`) },
      { label: arG(`ما الذي يفضله ${name}`), text: `الأوقات الممتعة المرتبطة بـ ${venus.house.ar.external} مع حوارات شيّقة وهادفة حول ${mercury.house.ar.external}.` },
      { label: `كيف تساعد ${name}`, text: arG(`ادعم رؤيته الطموحة في ${jupiter.house.ar.short} وسانده بهدوء للعودة إلى التوازن عندما يرتفع التوتر أو ينخفض الحماس.`) },
      { label: `كيف تكسب ثقة ${name}`, text: arG(`أظهر اهتماماً صادقاً بما يشغله في ${mercury.house.ar.short}، والتزم بوعودك معه في ${saturn.house.ar.short} بوضوح واستمرارية.`) },
      { label: `كيف تتجنب خسارة ${name}`, text: arG(`احترم حدوده الواضحة في ${mars.house.ar.external} دون أي محاولة للسيطرة، واحرص على ${sun.sign.ar.donts[0]}.`) },
      { label: `كيف تحقق تقدماً حقيقياً مع ${name}`, text: `اجمع بين الحماس واستكشاف الفرص في ${jupiter.house.ar.short} مع خطوات عملية منظمة وملتزمة في ${saturn.house.ar.short}.` },
      { label: `كيف تستخرج نقاط قوة ${name} وطاقاته الكاملة`, text: arG(`شجع ميزته الفريدة، وحفّز فضوله في ${mercury.house.ar.short}، وادعم انطلاقته التي لا تتوقف في ${mars.house.ar.short}.`) }
    ]
  };

  const suggestedQuestions = [
    arG(`كيف أتعامل مع ${name} بهدوء عندما تخرج طاقته عن الاتزان في النقاشات اليومية؟`),
    arG(`ما أفضل أسلوب لاحترام حدود ${name} في مجال ${mars.house.ar.short} دون إثارة التوتر؟`),
    arG(`كيف أفتح مع ${name} حواراً ناجحاً يلامس اهتمامه في ${mercury.house.ar.short}؟`),
    (byKey.Uranus.houseNumber === 10 || byKey.Neptune.houseNumber === 10)
      ? arG(`كيف أدعم ${name} في مساره المهني المتجدد وكيف يجد الاستقرار المناسب له؟`)
      : arG(`كيف أساند ${name} لتحقيق نمو حقيقي في ${jupiter.house.ar.short} و${saturn.house.ar.short}؟`)
  ];

  return {
    language: "ar",
    dir: "rtl",
    gender,
    subject: { name, gender: gender === "female" ? "أنثى" : "ذكر", birthDate, city: city || "غير محدد", birthTime: "غير معروف (الظهر المحلي · المنازل الطبيعية 1–12)" },
    zodiacEmblemSvg,
    natalWheelSvg,
    planets,
    zodiacOverview,
    coreCharacters,
    planetByPlanet,
    summaries,
    dosAndDonts,
    howToDeal,
    suggestedQuestions
  };
}

export async function runNatalChartSkill(input) {
  const name = String(input.full_name || "").trim();
  const birthDate = String(input.birth_date || "").trim();
  const city = String(input.birth_city || "").trim();
  const lang = String(input.language || "en").toLowerCase().startsWith("ar") ? "ar" : "en";
  const gender = String(input.gender || "male").toLowerCase().startsWith("f") ? "female" : "male";

  if (!name) throw new Error("Full Name (full_name) is required.");
  if (!birthDate) throw new Error("Birth Date (birth_date in YYYY-MM-DD) is required.");

  const timeZone = await resolveCityTimezone(city);
  const chart = computeNatalChart(birthDate, timeZone);
  const report = buildReport(name, birthDate, city, chart, lang, gender);

  return {
    engine: "astronomy-engine (VSOP87/ELP2000) + Official Character Profile",
    skillId: "natal-chart",
    title: lang === "ar" ? `ملف تحليل الشخصية — ${name}` : `Official Character Profile — ${name}`,
    ...report
  };
}
