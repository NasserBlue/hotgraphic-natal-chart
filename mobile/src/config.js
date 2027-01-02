export const API_BASE = (typeof window !== "undefined" && window.__HG_API_BASE__) || "https://chart.hotgraphicksa.com";
export const PUBLIC_WEB_URL = "https://chart.hotgraphicksa.com";
export const AUTH_SCHEME = "com.hotgraphicksa.zodiac";
export const AUTH_CALLBACK_URL = `${AUTH_SCHEME}://auth-callback`;

export const GCC_CITIES = [
  { ar: "الرياض، السعودية", en: "Riyadh, Saudi Arabia", shortAr: "الرياض", shortEn: "Riyadh" },
  { ar: "جدة، السعودية", en: "Jeddah, Saudi Arabia", shortAr: "جدة", shortEn: "Jeddah" },
  { ar: "الدمام، السعودية", en: "Dammam, Saudi Arabia", shortAr: "الدمام", shortEn: "Dammam" },
  { ar: "الجبيل، السعودية", en: "Jubail, Saudi Arabia", shortAr: "الجبيل", shortEn: "Jubail" },
  { ar: "دبي، الإمارات", en: "Dubai, UAE", shortAr: "دبي", shortEn: "Dubai" },
  { ar: "الكويت", en: "Kuwait City", shortAr: "الكويت", shortEn: "Kuwait" },
  { ar: "الدوحة، قطر", en: "Doha, Qatar", shortAr: "الدوحة", shortEn: "Doha" },
  { ar: "القاهرة، مصر", en: "Cairo, Egypt", shortAr: "القاهرة", shortEn: "Cairo" }
];

export const RELATIONSHIPS = [
  { id: "love_marriage", ar: "زواج وعاطفة", en: "Love & Marriage" },
  { id: "family", ar: "عائلة وأبناء", en: "Family" },
  { id: "friendship", ar: "صداقة", en: "Friendship" },
  { id: "work_business", ar: "عمل وشراكة", en: "Work & Business" },
  { id: "general", ar: "فهم عام", en: "General Insight" }
];
