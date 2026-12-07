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

// 100% Factually Verified Real-Life Couples & Success Partners (ZERO LLM Hallucinations!)
const VERIFIED_FAMOUS_DUOS = [
  // Air + Water
  {
    kind: "couple",
    signs: ["Libra", "Pisces"],
    elements: ["Air", "Water"],
    namesAr: "جون كراسينسكي وإيميلي بلانت",
    namesEn: "John Krasinski & Emily Blunt",
    signsAr: "الميزان (هوائي) ⇄ الحوت (مائي) — زوجان حقيقيان منذ 2010",
    signsEn: "Libra (Air) ⇄ Pisces (Water) — Real-Life Married Couple since 2010",
    lessonAr: "نموذج حقيقي لانسجام «أهل الفكر والحوار» مع «أهل المشاعر والعمق»؛ حيث يدعم الحوار الذكي والمرح الدفء العاطفي والإبداع المشترك حتى في مشاريعهم الفنية الناجحة معاً.",
    lessonEn: "A real-life example of Air (Thinkers) + Water (Feelings) thriving together: witty dialogue and calm partnership lifting deep emotional intuition and creative collaboration."
  },
  {
    kind: "couple",
    signs: ["Gemini", "Scorpio"],
    elements: ["Air", "Water"],
    namesAr: "نيكول كيدمان وكيث أوربان",
    namesEn: "Nicole Kidman & Keith Urban",
    signsAr: "الجوزاء (هوائي) ⇄ العقرب (مائي) — زوجان حقيقيان منذ 2006",
    signsEn: "Gemini (Air) ⇄ Scorpio (Water) — Real-Life Married Couple since 2006",
    lessonAr: "يثبتان أن الصراحة الهادئة وتبادل الأفكار (الهوائي) مع العمق والوفاء العاطفي (المائي) يصنعان شراكة متينة ومستمرة لسنوات طويلة.",
    lessonEn: "They prove how open curiosity and honest conversation (Air) paired with heartfelt loyalty and depth (Water) create a deeply lasting bond."
  },
  {
    kind: "work",
    signs: ["Scorpio", "Aquarius"],
    elements: ["Air", "Water"],
    namesAr: "بيل غيتس وبول ألين (مؤسسا مايكروسوفت)",
    namesEn: "Bill Gates & Paul Allen (Microsoft Co-Founders)",
    signsAr: "العقرب (مائي) ⇄ الدلو (هوائي) — شريكا نجاح حقيقيان",
    signsEn: "Scorpio (Water) ⇄ Aquarius (Air) — Real-Life Business Partners",
    lessonAr: "دمج الرؤية الفكرية المبتكرة مع التركيز العميق والإصرار صنع واحدة من أكبر شركات التقنية في العالم.",
    lessonEn: "Blending visionary Air-style thinking with deep Water-style focus built one of the world's most enduring technology companies."
  },
  // Air + Fire
  {
    kind: "couple",
    signs: ["Aquarius", "Leo"],
    elements: ["Air", "Fire"],
    namesAr: "أشتون كوتشر وميلا كونيس",
    namesEn: "Ashton Kutcher & Mila Kunis",
    signsAr: "الدلو (هوائي) ⇄ الأسد (ناري) — زوجان حقيقيان (توازن 180°)",
    signsEn: "Aquarius (Air) ⇄ Leo (Fire) — Real-Life Married Couple (180° Balance)",
    lessonAr: "مثال حي على كيمياء الهوائي والناري على نفس الموجة؛ فالأفكار المتجددة تزيد الحماس، والحماس يمنح الأفكار حياة ودفئاً حقيقياً.",
    lessonEn: "A textbook Air + Fire balance: fresh ideas fuel natural enthusiasm while warm energy turns concepts into joyful daily life."
  },
  {
    kind: "couple",
    signs: ["Libra", "Leo"],
    elements: ["Air", "Fire"],
    namesAr: "مات ديمون ولوسيانا باروسو",
    namesEn: "Matt Damon & Luciana Barroso",
    signsAr: "الميزان (هوائي) ⇄ الأسد (ناري) — زوجان حقيقيان منذ 2005",
    signsEn: "Libra (Air) ⇄ Leo (Fire) — Real-Life Married Couple since 2005",
    lessonAr: "الهدوء الدبلوماسي والتفاهم الفكري مع الدفء والحضور القوي يمنحان علاقتهما استقراراً هادئاً بعيداً عن الصخب.",
    lessonEn: "Diplomatic Air clarity paired with warm Fire presence keeps their long-term partnership grounded and joyful."
  },
  // Air + Earth
  {
    kind: "couple",
    signs: ["Aquarius", "Virgo"],
    elements: ["Air", "Earth"],
    namesAr: "الملك عبدالله الثاني والملكة رانيا العبدالله",
    namesEn: "King Abdullah II & Queen Rania of Jordan",
    signsAr: "الدلو (هوائي) ⇄ العذراء (ترابي) — زوجان حقيقيان منذ 1993",
    signsEn: "Aquarius (Air) ⇄ Virgo (Earth) — Real-Life Married Couple since 1993",
    lessonAr: "تكامل رائع بين الرؤية المستقبلية الواسعة (أهل الفكر) والدقة العملية والتنظيم الهادئ (أهل الأمان والاستقرار).",
    lessonEn: "A distinguished blend of forward-looking Air vision and grounded Earth organization and reliability."
  },
  {
    kind: "couple",
    signs: ["Gemini", "Virgo"],
    elements: ["Air", "Earth"],
    namesAr: "توم هولاند وزيندايا",
    namesEn: "Tom Holland & Zendaya",
    signsAr: "الجوزاء (هوائي) ⇄ العذراء (ترابي) — شريكان حقيقيان",
    signsEn: "Gemini (Air) ⇄ Virgo (Earth) — Real-Life Partners",
    lessonAr: "العفوية والروح المرحة (الهوائي) تتكامل مع الهدوء والتركيز العملي (الترابي) لتصنع دعماً متبادلاً مريحاً في الحياة والعمل.",
    lessonEn: "Playful Air spontaneity complements steady Earth focus to create calm, supportive teamwork."
  },
  {
    kind: "couple",
    signs: ["Aquarius", "Taurus"],
    elements: ["Air", "Earth"],
    namesAr: "جورج كلوني وأمل كلوني",
    namesEn: "George Clooney & Amal Clooney",
    signsAr: "الثور (ترابي) ⇄ الدلو (هوائي) — زوجان حقيقيان منذ 2014",
    signsEn: "Taurus (Earth) ⇄ Aquarius (Air) — Real-Life Married Couple since 2014",
    lessonAr: "الاستقرار والذوق الرفيع مع الذكاء الحواري والطموح الإنساني يمنحان علاقتهما احتراماً وتكاملاً لافتاً.",
    lessonEn: "Earth-style steadiness and Air-style intellect create deep mutual respect and purposeful partnership."
  },
  // Earth + Water
  {
    kind: "couple",
    signs: ["Cancer", "Capricorn"],
    elements: ["Earth", "Water"],
    namesAr: "الأمير ويليام والأميرة كيت ميدلتون",
    namesEn: "Prince William & Catherine, Princess of Wales",
    signsAr: "السرطان (مائي) ⇄ الجدي (ترابي) — زوجان حقيقيان (توازن 180°)",
    signsEn: "Cancer (Water) ⇄ Capricorn (Earth) — Real-Life Married Couple (180° Balance)",
    lessonAr: "أجمل مثال على انسجام «أهل المشاعر والعمق» مع «أهل الأمان والاستقرار»؛ حيث يبني الترابي مظلة الأمان ويملؤها المائي بالدفء والاحتواء.",
    lessonEn: "A classic Earth + Water harmony: steady Earth responsibility creates safety while warm Water empathy fills the home with care."
  },
  {
    kind: "couple",
    signs: ["Scorpio", "Virgo"],
    elements: ["Earth", "Water"],
    namesAr: "ريان رينولدز وبليك ليفلي",
    namesEn: "Ryan Reynolds & Blake Lively",
    signsAr: "العقرب (مائي) ⇄ العذراء (ترابي) — زوجان حقيقيان منذ 2012",
    signsEn: "Scorpio (Water) ⇄ Virgo (Earth) — Real-Life Married Couple since 2012",
    lessonAr: "الثقة العميقة والاهتمام بالتفاصيل الصغيرة يجعلانهما فريقاً متماسكاً يدعم بعضه في العائلة والمشاريع.",
    lessonEn: "Deep emotional loyalty paired with practical attention to detail makes them a remarkably supportive team."
  },
  // Fire + Earth
  {
    kind: "couple",
    signs: ["Leo", "Capricorn"],
    elements: ["Fire", "Earth"],
    namesAr: "باراك أوباما وميشيل أوباما",
    namesEn: "Barack Obama & Michelle Obama",
    signsAr: "الأسد (ناري) ⇄ الجدي (ترابي) — زوجان حقيقيان منذ 1992",
    signsEn: "Leo (Fire) ⇄ Capricorn (Earth) — Real-Life Married Couple since 1992",
    lessonAr: "الحضور القيادي الملهم (الناري) مع الصلابة العملية والتنظيم (الترابي) يظهران كيف يحوّل الشريكان الطموح إلى إنجاز ثابت.",
    lessonEn: "Inspiring Fire leadership paired with disciplined Earth execution shows how vision turns into lasting impact."
  },
  {
    kind: "couple",
    signs: ["Aries", "Taurus"],
    elements: ["Fire", "Earth"],
    namesAr: "ديفيد بيكهام وفيكتوريا بيكهام",
    namesEn: "David Beckham & Victoria Beckham",
    signsAr: "الثور (ترابي) ⇄ الحمل (ناري) — زوجان حقيقيان منذ 1999",
    signsEn: "Taurus (Earth) ⇄ Aries (Fire) — Real-Life Married Couple since 1999",
    lessonAr: "المبادرة السريعة والجرأة (الناري) مع الصبر والثبات (الترابي) حافظت على نجاحهما العائلي والتجاري لأكثر من ربع قرن.",
    lessonEn: "Bold Fire initiative grounded by patient Earth steadiness has sustained both their family and global brands for decades."
  },
  {
    kind: "couple",
    signs: ["Virgo", "Sagittarius"],
    elements: ["Fire", "Earth"],
    namesAr: "بيونسيه وجاي زي",
    namesEn: "Beyoncé & Jay-Z",
    signsAr: "العذراء (ترابي) ⇄ القوس (ناري) — زوجان حقيقيان منذ 2008",
    signsEn: "Virgo (Earth) ⇄ Sagittarius (Fire) — Real-Life Married Couple since 2008",
    lessonAr: "إتقان التفاصيل (الترابي) مع النظرة الواسعة والطموح الكبير (الناري) يصنعان شراكة قوية ومثمرة.",
    lessonEn: "Meticulous Earth craftsmanship combined with expansive Fire ambition builds remarkable shared success."
  },
  // Fire + Water
  {
    kind: "couple",
    signs: ["Aries", "Pisces"],
    elements: ["Fire", "Water"],
    namesAr: "ستيفن كاري وعائشة كاري",
    namesEn: "Stephen Curry & Ayesha Curry",
    signsAr: "الحوت (مائي) ⇄ الحمل (ناري) — زوجان حقيقيان منذ 2011",
    signsEn: "Pisces (Water) ⇄ Aries (Fire) — Real-Life Married Couple since 2011",
    lessonAr: "الهدوء والحدس العميق (المائي) مع الحماس والمبادرة (الناري) يصنعان توازناً دافئاً بين السكينة والطموح.",
    lessonEn: "Calm Water intuition paired with energetic Fire drive balances peaceful warmth with bold momentum."
  },
  {
    kind: "couple",
    signs: ["Leo", "Cancer"],
    elements: ["Fire", "Water"],
    namesAr: "كريس هيمسورث وإلسا باتاكي",
    namesEn: "Chris Hemsworth & Elsa Pataky",
    signsAr: "الأسد (ناري) ⇄ السرطان (مائي) — زوجان حقيقيان منذ 2010",
    signsEn: "Leo (Fire) ⇄ Cancer (Water) — Real-Life Married Couple since 2010",
    lessonAr: "طاقة العطاء والحماس (الناري) تحمي وتُسعد الدفء العائلي والاحتواء (المائي) في علاقة مليئة بالود.",
    lessonEn: "Generous Fire warmth and protective Water care reinforce each other into a deeply affectionate bond."
  },
  {
    kind: "work",
    signs: ["Pisces", "Leo"],
    elements: ["Fire", "Water"],
    namesAr: "ستيف جوبز وستيف وزنياك (مؤسسا آبل)",
    namesEn: "Steve Jobs & Steve Wozniak (Apple Co-Founders)",
    signsAr: "الحوت (مائي) ⇄ الأسد (ناري) — شريكا نجاح حقيقيان",
    signsEn: "Pisces (Water) ⇄ Leo (Fire) — Real-Life Business Partners",
    lessonAr: "الخيال الإبداعي والحدس (المائي) مع الجرأة والقدرة التنفيذية المبدعة (الناري) أطلقا ثورة غيرت عالم التقنية.",
    lessonEn: "Imaginative Water vision combined with bold Fire execution sparked a creative revolution."
  },
  // Same Element: Water + Water
  {
    kind: "couple",
    signs: ["Cancer", "Pisces"],
    elements: ["Water", "Water"],
    namesAr: "ليونيل ميسي وأنتونيلا روكوزو",
    namesEn: "Lionel Messi & Antonela Roccuzzo",
    signsAr: "السرطان (مائي) ⇄ الحوت (مائي) — زوجان حقيقيان",
    signsEn: "Cancer (Water) ⇄ Pisces (Water) — Real-Life Married Couple",
    lessonAr: "تفاهم فطري هادئ بين قلبين من «أهل المشاعر والعمق»؛ حيث تكفي نظرة واحدة للشعور بالأمان والوفاء والدعم الصامت.",
    lessonEn: "Effortless Water-to-Water understanding where quiet loyalty and emotional intuition speak louder than words."
  },
  {
    kind: "couple",
    signs: ["Cancer", "Scorpio"],
    elements: ["Water", "Water"],
    namesAr: "توم هانكس وريتا ويلسون",
    namesEn: "Tom Hanks & Rita Wilson",
    signsAr: "السرطان (مائي) ⇄ العقرب (مائي) — زوجان حقيقيان منذ 1988",
    signsEn: "Cancer (Water) ⇄ Scorpio (Water) — Real-Life Married Couple since 1988",
    lessonAr: "أكثر من ثلاثين عاماً من المودة والوفاء تثبت قوة التناغم العاطفي حين يجتمع الاحتواء مع الصدق العميق.",
    lessonEn: "Over three decades together show how nurturing care and deep emotional honesty build lifelong trust."
  },
  // Same Element: Air + Air
  {
    kind: "couple",
    signs: ["Aquarius", "Aquarius"],
    elements: ["Air", "Air"],
    namesAr: "كريستيانو رونالدو وجورجينا رودريغيز",
    namesEn: "Cristiano Ronaldo & Georgina Rodríguez",
    signsAr: "الدلو (هوائي) ⇄ الدلو (هوائي) — شريكان حقيقيان منذ 2016",
    signsEn: "Aquarius (Air) ⇄ Aquarius (Air) — Real-Life Partners since 2016",
    lessonAr: "اجتماع «أهل الفكر والحوار» يمنح الطرفين حرية التطور المتبادل وتفاهماً سريعاً حول الأهداف الكبيرة.",
    lessonEn: "Air + Air partnership gives both room to grow independently while staying effortlessly aligned on big goals."
  },
  {
    kind: "couple",
    signs: ["Libra", "Libra"],
    elements: ["Air", "Air"],
    namesAr: "مايكل دوغلاس وكاثرين زيتا جونز",
    namesEn: "Michael Douglas & Catherine Zeta-Jones",
    signsAr: "الميزان (هوائي) ⇄ الميزان (هوائي) — زوجان حقيقيان منذ 2000",
    signsEn: "Libra (Air) ⇄ Libra (Air) — Real-Life Married Couple since 2000",
    lessonAr: "تشابه الذوق وحب الحوار الهادئ يخلقان شراكة متوازنة وراقية تدوم عبر السنوات.",
    lessonEn: "Shared appreciation for harmony and open dialogue sustains an elegant, enduring partnership."
  },
  // Same Element: Fire + Fire
  {
    kind: "work",
    signs: ["Aries", "Leo"],
    elements: ["Fire", "Fire"],
    namesAr: "لاري بيج وسيرغي برين (مؤسسا جوجل)",
    namesEn: "Larry Page & Sergey Brin (Google Co-Founders)",
    signsAr: "الحمل (ناري) ⇄ الأسد (ناري) — شريكا نجاح حقيقيان",
    signsEn: "Aries (Fire) ⇄ Leo (Fire) — Real-Life Co-Founders",
    lessonAr: "التقاء طاقتين من «أهل الطاقة والحماس» حين تتجهان نحو هدف مشترك واحد يصنع قفزات استثنائية.",
    lessonEn: "When two high-energy Fire minds aim at one shared mission, their combined momentum creates breakthroughs."
  },
  {
    kind: "couple",
    signs: ["Aries", "Aries"],
    elements: ["Fire", "Fire"],
    namesAr: "سارة جيسيكا باركر وماثيو برودريك",
    namesEn: "Sarah Jessica Parker & Matthew Broderick",
    signsAr: "الحمل (ناري) ⇄ الحمل (ناري) — زوجان حقيقيان منذ 1997",
    signsEn: "Aries (Fire) ⇄ Aries (Fire) — Real-Life Married Couple since 1997",
    lessonAr: "الحيوية المشتركة والاحترام المتبادل لاستقلالية كل طرف تحافظ على شرارة الحماس والود لسنوات طويلة.",
    lessonEn: "Shared vitality paired with respect for each other's independence keeps warmth alive for decades."
  },
  // Same Element: Earth + Earth
  {
    kind: "couple",
    signs: ["Capricorn", "Virgo"],
    elements: ["Earth", "Earth"],
    namesAr: "ليبرون جيمس وسافانا جيمس",
    namesEn: "LeBron James & Savannah James",
    signsAr: "الجدي (ترابي) ⇄ العذراء (ترابي) — زوجان حقيقيان منذ 2013",
    signsEn: "Capricorn (Earth) ⇄ Virgo (Earth) — Real-Life Married Couple since 2013",
    lessonAr: "التقاء «أهل الأمان والاستقرار» يصنع بيتاً هادئاً ومنظماً يدعم النجاح طويل المدى بلا ضجيج.",
    lessonEn: "Earth + Earth synergy builds a calm, deeply dependable foundation for long-term family and life goals."
  },
  {
    kind: "work",
    signs: ["Virgo", "Capricorn"],
    elements: ["Earth", "Earth"],
    namesAr: "وارن بافيت وتشارلي مانغر",
    namesEn: "Warren Buffett & Charlie Munger",
    signsAr: "العذراء (ترابي) ⇄ الجدي (ترابي) — شريكا نجاح لأكثر من 60 عاماً",
    signsEn: "Virgo (Earth) ⇄ Capricorn (Earth) — Real-Life Business Partners for 60+ Years",
    lessonAr: "الصبر والعقلانية العملية والثقة الثابتة حولت شراكتهما إلى أنجح ثنائي استثماري في التاريخ.",
    lessonEn: "Patience, practical wisdom, and unwavering reliability made them history's most iconic business duo."
  }
];

function pickVerifiedFamousDuos(sunA, sunB, relKey, ar) {
  const sA = sunA?.signKey || "Gemini";
  const sB = sunB?.signKey || "Pisces";
  const eA = sunA?.elementKey || "Air";
  const eB = sunB?.elementKey || "Water";

  const hasExactSigns = (d) =>
    (d.signs[0] === sA && d.signs[1] === sB) || (d.signs[0] === sB && d.signs[1] === sA);
  const hasExactElements = (d) =>
    (d.elements[0] === eA && d.elements[1] === eB) || (d.elements[0] === eB && d.elements[1] === eA);

  const scored = VERIFIED_FAMOUS_DUOS.map((d) => {
    let score = 0;
    if (hasExactSigns(d)) score += 100;
    if (hasExactElements(d)) score += 40;
    if (relKey === "work" && d.kind === "work") score += 25;
    if (relKey !== "work" && d.kind === "couple") score += 15;
    return { d, score };
  })
    .filter((x) => x.score >= 40)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  return scored.map(({ d }) => ({
    names: ar ? d.namesAr : d.namesEn,
    signs: ar ? d.signsAr : d.signsEn,
    lesson: ar ? d.lessonAr : d.lessonEn
  }));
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
 * Builds a 100% deterministic, chart-locked Core Blueprint so every regeneration ALWAYS preserves
 * the exact same core value, core truths, and core pillars — while Gemini brings each pillar to life
 * in vivid, warm, deeply realistic generative prose!
 */
function buildDeterministicCoreBlueprint(reportA, reportB, signals, rel, ar) {
  const nA = reportA.subject.name;
  const nB = reportB.subject.name;
  const get = (r, k) => r.placements.find((p) => p.planetKey === k);
  const sunA = get(reportA, "Sun"), moonA = get(reportA, "Moon"), mercA = get(reportA, "Mercury"), venA = get(reportA, "Venus"), marsA = get(reportA, "Mars");
  const sunB = get(reportB, "Sun"), moonB = get(reportB, "Moon"), mercB = get(reportB, "Mercury"), venB = get(reportB, "Venus"), marsB = get(reportB, "Mars");

  // 1) Core Chemistry Anchor (Sun + Moon + Cross-Core match)
  const exactCross = signals.coreLinks.filter((l) => l.relation === "EXACT_SAME_SIGN" || l.relation === "COMPLEMENTARY_180_BALANCE" || l.relation.startsWith("NATURAL_FLOW"));
  const coreAnchor = {
    aOuter: `${nA} Outer(Sun)=${sunA?.signName}/${sunA?.elementKey} (${sunA?.balanced})`,
    aInner: `${nA} Inner(Moon)=${moonA?.signName}/${moonA?.elementKey} (${moonA?.balanced})`,
    bOuter: `${nB} Outer(Sun)=${sunB?.signName}/${sunB?.elementKey} (${sunB?.balanced})`,
    bInner: `${nB} Inner(Moon)=${moonB?.signName}/${moonB?.elementKey} (${moonB?.balanced})`,
    highlightedCrossLinks: exactCross.map((l) => `${l.pair} => ${l.relation}`)
  };

  // 2) Locked 4-5 Balance & Flow Pillars (180° grouped first, then Same-Page, then Core/Venus/Mercury bridge)
  const flowAnchors = [];
  for (const b of signals.groupedBalances.slice(0, 3)) {
    flowAnchors.push(`180° Balance: ${nA}[${b.aPlanets.join("+")}] balances ${nB}[${b.bPlanets.join("+")}]`);
  }
  for (const sp of signals.samePage.slice(0, 2)) {
    flowAnchors.push(`Natural Same-Page Flow: ${sp}`);
  }
  if (flowAnchors.length < 4 && exactCross.length) {
    flowAnchors.push(`Outer-Inner Emotional Bridge: ${exactCross[0].pair}`);
  }
  if (flowAnchors.length < 4) {
    flowAnchors.push(`Dialogue & Curiosity Bridge: ${nA} Mercury(${mercA?.signName}/${mercA?.balanced}) + ${nB} Mercury(${mercB?.signName}/${mercB?.balanced})`);
  }
  if (flowAnchors.length < 5) {
    flowAnchors.push(`Care & Warmth Synergy: ${nA} Venus(${venA?.signName}/${venA?.houseShort}) + ${nB} Venus(${venB?.signName}/${venB?.houseShort})`);
  }

  // 3) Locked 3-4 Challenges / Different-Interests Pillars (~90° + Mars drive + pace/element gap)
  const challengeAnchors = [];
  for (const ch of signals.challenges.slice(0, 2)) {
    challengeAnchors.push(`~90° Difference/Challenge: ${ch}`);
  }
  challengeAnchors.push(`Mars Drive & Anger/Action Style (DO NOT block or force-change in the heat of the moment): ${nA} Mars(${marsA?.signName}/${marsA?.elementKey}) vs ${nB} Mars(${marsB?.signName}/${marsB?.elementKey})`);
  if (challengeAnchors.length < 3) {
    challengeAnchors.push(`Outer Pace vs Inner Needs: ${nA} Sun(${sunA?.elementKey})/Moon(${moonA?.elementKey}) vs ${nB} Sun(${sunB?.elementKey})/Moon(${moonB?.elementKey})`);
  }

  // 4) Locked 3+3 Keys Anchors (Sun, Moon, Venus/Mars)
  const keysAAnchors = [
    `Key 1 for ${nA} (Outer Mind/Style): ${sunA?.signName}(${sunA?.elementKey}) + Mercury(${mercA?.signName}) — ${sunA?.balanced}`,
    `Key 2 for ${nA} (Inner Emotional Recharge): Moon ${moonA?.signName}(${moonA?.elementKey}) — ${moonA?.balanced}`,
    `Key 3 for ${nA} (Drive/Love Language): Venus(${venA?.signName}) & Mars(${marsA?.signName}) — ${venA?.houseShort}`
  ];
  const keysBAnchors = [
    `Key 1 for ${nB} (Outer Presence/Style): ${sunB?.signName}(${sunB?.elementKey}) + Mercury(${mercB?.signName}) — ${sunB?.balanced}`,
    `Key 2 for ${nB} (Inner Emotional Recharge): Moon ${moonB?.signName}(${moonB?.elementKey}) — ${moonB?.balanced}`,
    `Key 3 for ${nB} (Drive/Love Language): Venus(${venB?.signName}) & Mars(${marsB?.signName}) — ${venB?.houseShort}`
  ];

  // 5) Locked 5 Mutual Gain Pillars
  const gainAnchors = ar
    ? [
        `1. المشاريع والدخل المشترك (دمج ${nA}: ${sunA?.houseShort} مع ${nB}: ${sunB?.houseShort})`,
        `2. العطاء وتقبّل الاهتمام (كيف يتقبّل كل طرف حب وعناية الآخر بفرح — ${venA?.signName} و ${venB?.signName})`,
        `3. حل المشكلات واتخاذ القرارات الذكية (${mercA?.signName} مع ${mercB?.signName})`,
        `4. الدعم والتوجيه وتطوير الذات (مساعدة بعضهما على النضج والإنجاز ${rel.ctxAr})`,
        `5. الحوار العميق والإنصات الآمن (تلاقي ${moonA?.signName} مع ${moonB?.signName})`
      ]
    : [
        `1. Shared Projects & Income (combining ${nA}: ${sunA?.houseShort} with ${nB}: ${sunB?.houseShort})`,
        `2. Giving & Receiving Care (enjoying each other's natural care — ${venA?.signName} & ${venB?.signName})`,
        `3. Smarter Decisions & Problem-Solving (${mercA?.signName} + ${mercB?.signName})`,
        `4. Coaching, Support & Personal Growth (${rel.ctxEn})`,
        `5. Deep Dialogue & Safe Listening (${moonA?.signName} + ${moonB?.signName})`
      ];

  return { coreAnchor, flowAnchors: flowAnchors.slice(0, 5), challengeAnchors: challengeAnchors.slice(0, 4), keysAAnchors, keysBAnchors, gainAnchors };
}

/**
 * Normalizes & guarantees every section is complete (e.g., Section 4 NEVER has empty `detail`, Section 5 NEVER misses `title`!).
 */
function normalizeNarrative(raw, fallback) {
  const cleanKeys = (arr, fbArr) => {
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
    const src = Array.isArray(arr) && arr.length ? arr.slice(0, 6) : fbArr;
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
    keysForA: cleanKeys(raw.tipsToWinA || raw.keysForA, fallback.keysForA),
    keysForB: cleanKeys(raw.tipsToWinB || raw.keysForB, fallback.keysForB),
    mutualGains: cleanGains(raw.mutualGains, fallback.mutualGains)
  };
}

/**
 * Generates ALL 5 rich, vivid, realistic sections from the deterministic Core Blueprint using FAST reliable Gemini models!
 */
async function generateFullCompatibilityNarrativeWithGemini({ reportA, reportB, signals, rel, ar, seed }) {
  const fallback = buildGenderFallback(reportA, reportB, signals, rel, ar);
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return { narrative: fallback, aiLive: false, aiError: "GEMINI_API_KEY missing" };

  // Fast, proven models ONLY (avoid 48s-240s thinking models that time out on Render!)
  const attempts = [
    { model: "gemini-flash-lite-latest", temp: 0.45, useSeed: true },
    { model: process.env.SEO_GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite", temp: 0.45, useSeed: true },
    { model: "gemini-flash-lite-latest", temp: 0.4, useSeed: false }
  ];

  const nA = reportA.subject.name;
  const nB = reportB.subject.name;
  const gA = reportA.subject.gender === "female" ? (ar ? "أنثى (تحدث عنها دائماً بصيغة المؤنث!)" : "Female (she/her)") : (ar ? "ذكر (تحدث عنه دائماً بصيغة المذكر!)" : "Male (he/him)");
  const gB = reportB.subject.gender === "female" ? (ar ? "أنثى (تحدث عنها دائماً بصيغة المؤنث!)" : "Female (she/her)") : (ar ? "ذكر (تحدث عنه دائماً بصيغة المذكر!)" : "Male (he/him)");

  const blueprint = buildDeterministicCoreBlueprint(reportA, reportB, signals, rel, ar);

  const prompt = ar
    ? `أنت مستشار شخصيات وعلاقات عربي محترف، دافئ، وعميق البصيرة يتبع منهج HotGraphic.
مهمتك: تحويل "المخطط الأساسي الثابت" أدناه إلى تقرير علاقة حيّ، عميق، ومؤثر لنوع العلاقة: "${rel.ar}" — يقرؤه القارئ فيشعر بدهشة حقيقية وكأنك تصف علاقتهما في الواقع!

بيانات الطرفين (التزم بصيغة المذكر والمؤنث بدقة 100% في كل جملة!):
- الشخص الأول: "${nA}" | الجنس: ${gA}
- الشخص الثاني: "${nB}" | الجنس: ${gB}

المخطط الأساسي الثابت (التزم بكل محور من هذه المحاور بنفس الترتيب لضمان ثبات جوهر التقرير دائماً، واكتب بلغة إنسانية يومية دافئة بدون ذكر أسماء الكواكب أو الأرقام أو الدرجات!):
1) محور الكيمياء الرئيسية (الشمس=الشخصية الخارجية، القمر=الشخصية الداخلية):
${JSON.stringify(blueprint.coreAnchor)}

2) محاور التوازن والتناغم (اكتب نقطة غنية لكل محور — 4 إلى 5 نقاط):
${JSON.stringify(blueprint.flowAnchors)}

3) محاور التحديات البسيطة واختلاف الاهتمامات (اكتب نقطة مطمئنة وواقعية لكل محور — 3 نقاط):
${JSON.stringify(blueprint.challengeAnchors)}

4) محاور مفاتيح التعامل (3 لـ ${nA} و 3 لـ ${nB}):
- كيف يكسب ${nB} قلب وتقدير ${nA} (tipsToWinA): ${JSON.stringify(blueprint.keysAAnchors)}
- كيف يكسب ${nA} قلب وتقدير ${nB} (tipsToWinB): ${JSON.stringify(blueprint.keysBAnchors)}

5) محاور فرص المكسب المشترك الـ 5 (اكتب فرصة ملهمة وملموسة لكل محور):
${JSON.stringify(blueprint.gainAnchors)}

قواعد الجودة والعمق (إلزامية!):
- اكتب بأسلوب قصصي إنساني دافئ وملموس يصف تفاصيل الحياة الحقيقية (مثل: نقاش ميزانية البيت، العودة من يوم عمل متعب، الحاجة لصمت هادئ، لحظة غضب عابرة، مشروع صغير مشترك، دعم عاطفي قبل تقديم الحلول).
- ممنوع الحشو أو الكلام العام الفضفاض أو تكرار نفس الصيغة.
- العناصر: الهوائي = أهل الفكر والحوار، الناري = أهل الطاقة والحماس، الترابي = أهل الأمان والاستقرار، المائي = أهل المشاعر والعمق. (الهوائي والناري على نفس الصفحة؛ الترابي والمائي ينسجمان بطبيعتهما).
- بدون نسب مئوية أو أرقام توافق، وبدون عبارة "هذا التقرير إيجابي 100%"، ولا تنصح بالانفصال أبداً.
- في القسم الأول (coreChemistry): إذا كان خارجي أحد الطرفين يشبه أو يتكامل مع داخلي الطرف الآخر، ابرز هذا الاكتشاف في بداية الفقرة!
- في القسم الرابع (tipsToWinA و tipsToWinB): كل عنصر يجب أن يحتوي على title + detail من جملتين غنيتين + example واقعي (ممنوع ترك أي حقل فارغاً!).
- في القسم الخامس (mutualGains): كل عنصر يجب أن يحتوي على area + title جذاب + detail مؤثر + example واقعي ملموس!

أعد النتيجة بصيغة JSON صالحة تماماً فقط:
{
  "coreChemistry": { "badge": "وسم مختصر للعناصر", "headline": "عنوان عميق ومؤثر", "summary": "فقرة غنية من 4 جمل تشرح الخارجي والداخلي للطرفين وأي تقاطع بين خارجي أحدهما وداخلي الآخر" },
  "balanceAndFlow": [ { "title": "عنوان جذاب ومشتق من الشرح", "explanation": "شرح إنساني عميق من 2-3 جمل", "example": "مثال يومي واقعي ملموس ${rel.ctxAr}" } ],
  "challengesToWatch": [ { "title": "عنوان مطمئن وواضح", "explanation": "شرح السبب الواقعي ولماذا هو طبيعي من 2-3 جمل", "example": "موقف يومي محدد + طريقة التعامل الهادئة والذكية معه" } ],
  "tipsToWinA": [ { "title": "عنوان طبيعي عن ${nA}", "detail": "جملتان دافئتان تشرحان ما يحتاجه ${nA} وكيف يكسب ${nB} قلبه وتقديره", "example": "موقف أو لفتة عملية يفعلها ${nB} لـ ${nA}" } ],
  "tipsToWinB": [ { "title": "عنوان طبيعي عن ${nB}", "detail": "جملتان دافئتان تشرحان ما يحتاجه ${nB} وكيف يكسب ${nA} قلبه وتقديره", "example": "موقف أو لفتة عملية يفعلها ${nA} لـ ${nB}" } ],
  "mutualGains": [ { "area": "المجال", "title": "عنوان مؤثر وجذاب", "detail": "شرح عملي مؤثر من 2-3 جمل", "example": "مثال يومي ملموس يوضح كيف يطبقان الفرصة معاً" } ]
}`
    : `You are a warm, perceptive, deeply insightful HotGraphic relationship advisor.
Turn the locked Core Blueprint below into a vivid, emotionally resonant, real-life Relationship Guide for "${rel.en}" that makes readers feel deeply understood.

People (strictly respect each person's gender pronouns in every sentence!):
- Person A: "${nA}" | Gender: ${gA}
- Person B: "${nB}" | Gender: ${gB}

Locked Core Blueprint (cover EVERY pillar below in order so the core truth stays 100% consistent across regenerations, written in warm human language with ZERO planet/degree jargon!):
1) Core Chemistry Anchor (Sun=Outer, Moon=Inner):
${JSON.stringify(blueprint.coreAnchor)}

2) Balance & Natural Flow Pillars (write 1 vivid insight per pillar — 4 to 5 items):
${JSON.stringify(blueprint.flowAnchors)}

3) Challenges & Different-Interests Pillars (write 1 reassuring, realistic insight per pillar — 3 items):
${JSON.stringify(blueprint.challengeAnchors)}

4) Essential Keys Pillars (3 for ${nA}, 3 for ${nB}):
- How ${nB} wins ${nA}'s heart & appreciation (tipsToWinA): ${JSON.stringify(blueprint.keysAAnchors)}
- How ${nA} wins ${nB}'s heart & appreciation (tipsToWinB): ${JSON.stringify(blueprint.keysBAnchors)}

5) 5 Mutual-Gain Pillars (write 1 touching, inspiring opportunity per pillar):
${JSON.stringify(blueprint.gainAnchors)}

Quality Rules:
- Write with warm, concrete everyday realism (budgeting, coming home tired after work, needing quiet recharge, brief frustration, building a small joint project, offering empathy before logic). Zero generic fluff!
- Elements: Air = Thinkers, Fire = Energy, Earth = Security, Water = Feelings. (Air+Fire click naturally; Earth+Water feel comfortable naturally).
- Zero compatibility scores/percentages, do NOT say "this report is 100% positive", never advise breaking up.
- coreChemistry: Highlight any Outer-to-Inner cross-resonance right away!
- Every tipsToWinA/tipsToWinB item MUST have title + 2 rich sentences in detail + concrete example.
- Every mutualGains item MUST have area + engaging title + heartfelt detail + vivid real-life example.

Return ONLY valid JSON:
{
  "coreChemistry": { "badge": "Short element badge", "headline": "Insightful headline", "summary": "4 rich sentences covering Sun+Moon and outer/inner links" },
  "balanceAndFlow": [ { "title": "Engaging title", "explanation": "2-3 vivid human sentences", "example": "Concrete everyday example" } ],
  "challengesToWatch": [ { "title": "Reassuring clear title", "explanation": "2-3 sentences explaining why it happens naturally", "example": "Specific everyday situation + calm smart response" } ],
  "tipsToWinA": [ { "title": "Natural title about ${nA}", "detail": "2 warm sentences on what ${nA} needs and how ${nB} wins ${nA}'s appreciation", "example": "Concrete gesture by ${nB} for ${nA}" } ],
  "tipsToWinB": [ { "title": "Natural title about ${nB}", "detail": "2 warm sentences on what ${nB} needs and how ${nA} wins ${nB}'s appreciation", "example": "Concrete gesture by ${nA} for ${nB}" } ],
  "mutualGains": [ { "area": "Category", "title": "Touching title", "detail": "2-3 heartfelt practical sentences", "example": "Vivid everyday example" } ]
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
    "v4",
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
  const famousInspiration = pickVerifiedFamousDuos(sunA, sunB, relKey, ar);

  const result = {
    type: "compatibility",
    version: 4,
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
    famousInspiration,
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
