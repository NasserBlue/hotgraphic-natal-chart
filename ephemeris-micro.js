/**
 * HotGraphic Zodiac — Deterministic $0.05 USDC Micro-Engines ($0 LLM Cost, <30ms)
 * 1) computeEphemerisMicro: Exact VSOP87/ELP2000 10-planet ecliptic longitudes, signs, houses, elements, aspects & optional SVG wheel.
 * 2) computeSynastryMathMicro: Deterministic two-chart cross-aspects (0°/60°/90°/120°/180°), Sun/Moon element chemistry & 180° balancing clusters.
 */

import { computeNatalChart, resolveCityTimezone } from "./natal-engine.js";
import { generateNatalWheelSvg } from "./natal-svg.js";

function angleDiff(a, b) {
  const d = Math.abs((a - b) % 360);
  return d > 180 ? 360 - d : d;
}

function classifyElementPair(e1, e2) {
  if (!e1 || !e2) return "unknown";
  if (e1 === e2) return "same";
  if ((e1 === "Air" && e2 === "Fire") || (e1 === "Fire" && e2 === "Air")) return "air-fire";
  if ((e1 === "Earth" && e2 === "Water") || (e1 === "Water" && e2 === "Earth")) return "earth-water";
  return "different-worlds";
}

const SYNASTRY_ASPECTS = [
  { key: "conjunction", angle: 0, orb: 8, harmony: "fusion", labelEn: "Conjunction (0°)", labelAr: "اقتران (0°)" },
  { key: "sextile", angle: 60, orb: 5, harmony: "supportive", labelEn: "Sextile (60°)", labelAr: "تسديس (60°)" },
  { key: "square", angle: 90, orb: 6, harmony: "growth_tension", labelEn: "Square (90°)", labelAr: "تربيع (90°)" },
  { key: "trine", angle: 120, orb: 7, harmony: "natural_flow", labelEn: "Trine (120°)", labelAr: "تثليث (120°)" },
  { key: "opposition", angle: 180, orb: 8, harmony: "balancing_polarity", labelEn: "Opposition (180°)", labelAr: "مقابلة موازِنة (180°)" }
];

function summarizePlacements(placements, ar) {
  const elements = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
  const rows = placements.map((p) => {
    const elKey = p.sign?.en?.element || "Air";
    if (elements[elKey] !== undefined) elements[elKey] += 1;
    return {
      planet: p.planetKey,
      planetLabel: ar ? p.planet?.ar?.name : p.planet?.en?.name,
      symbol: p.planetSymbol,
      sign: p.signKey,
      signLabel: ar ? p.sign?.ar?.name : p.sign?.en?.name,
      signSymbol: p.signSymbol,
      element: elKey,
      longitude: p.longitude,
      degreeInSign: p.degreeInSign,
      houseNumber: p.houseNumber,
      tier: p.tier,
      rank: p.rank
    };
  });
  const dominantElement = Object.entries(elements).sort((a, b) => b[1] - a[1])[0]?.[0] || "Air";
  return { rows, elements, dominantElement };
}

export async function computeEphemerisMicro(input = {}) {
  const birthDate = String(input.birth_date || input.birthDate || "").trim();
  if (!birthDate) {
    throw new Error("birth_date is required in YYYY-MM-DD format (e.g., 1992-05-26).");
  }
  const city = String(input.birth_city || input.birthCity || "").trim();
  const ar = String(input.language || "en").toLowerCase().startsWith("ar");
  const includeSvg = Boolean(input.include_svg ?? input.includeSvg);

  const timeZone = await resolveCityTimezone(city);
  const chart = computeNatalChart(birthDate, timeZone);
  const { rows, elements, dominantElement } = summarizePlacements(chart.placements, ar);

  const sun = rows.find((p) => p.planet === "Sun");
  const moon = rows.find((p) => p.planet === "Moon");

  const aspects = (chart.aspects || []).map((a) => ({
    planetA: a.planetA,
    planetB: a.planetB,
    aspect: a.aspectKey,
    symbol: a.symbol,
    orb: a.orb,
    label: ar ? a.aspect?.ar : a.aspect?.en
  }));

  const out = {
    ok: true,
    engine: "astronomy-engine (VSOP87/ELP2000)",
    deterministic: true,
    llmUsed: false,
    input: {
      birthDate,
      city: city || "UTC",
      resolvedTimezone: timeZone,
      referenceTime: "12:00 local noon (Natural Houses 1-12)"
    },
    core: {
      sunSign: sun?.sign || "",
      sunSignLabel: sun?.signLabel || "",
      sunDegree: sun?.degreeInSign ?? 0,
      moonSign: moon?.sign || "",
      moonSignLabel: moon?.signLabel || "",
      moonDegree: moon?.degreeInSign ?? 0,
      dominantElement,
      elementCounts: elements
    },
    planets: rows,
    majorAspects: aspects
  };

  if (includeSvg) {
    out.natalWheelSvg = generateNatalWheelSvg(chart, ar ? "ar" : "en");
  }
  return out;
}

export async function computeSynastryMathMicro(input = {}) {
  const pAIn = input.person_a || input.personA || {};
  const pBIn = input.person_b || input.personB || {};
  const dateA = String(pAIn.birth_date || pAIn.birthDate || "").trim();
  const dateB = String(pBIn.birth_date || pBIn.birthDate || "").trim();
  if (!dateA || !dateB) {
    throw new Error("Both person_a.birth_date and person_b.birth_date (YYYY-MM-DD) are required.");
  }
  const cityA = String(pAIn.birth_city || pAIn.birthCity || "").trim();
  const cityB = String(pBIn.birth_city || pBIn.birthCity || "").trim();
  const ar = String(input.language || "en").toLowerCase().startsWith("ar");

  const [tzA, tzB] = await Promise.all([resolveCityTimezone(cityA), resolveCityTimezone(cityB)]);
  const chartA = computeNatalChart(dateA, tzA);
  const chartB = computeNatalChart(dateB, tzB);

  const sumA = summarizePlacements(chartA.placements, ar);
  const sumB = summarizePlacements(chartB.placements, ar);

  const findP = (rows, key) => rows.find((p) => p.planet === key);
  const sunA = findP(sumA.rows, "Sun"), moonA = findP(sumA.rows, "Moon");
  const sunB = findP(sumB.rows, "Sun"), moonB = findP(sumB.rows, "Moon");

  const crossAspects = [];
  const personalPlanets = new Set(["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"]);

  for (const a of sumA.rows) {
    for (const b of sumB.rows) {
      if (!personalPlanets.has(a.planet) && !personalPlanets.has(b.planet)) continue;
      const diff = angleDiff(a.longitude, b.longitude);
      for (const asp of SYNASTRY_ASPECTS) {
        const orb = Math.abs(diff - asp.angle);
        if (orb <= asp.orb) {
          crossAspects.push({
            planetA: a.planet,
            signA: a.sign,
            planetB: b.planet,
            signB: b.sign,
            aspect: asp.key,
            angle: asp.angle,
            orb: Number(orb.toFixed(1)),
            harmony: asp.harmony,
            label: ar ? asp.labelAr : asp.labelEn
          });
          break;
        }
      }
    }
  }
  crossAspects.sort((x, y) => x.orb - y.orb);

  const balancing180 = crossAspects.filter((x) => x.aspect === "opposition");
  const harmonicFlow = crossAspects.filter((x) => x.aspect === "trine" || x.aspect === "sextile" || x.aspect === "conjunction");
  const growthSquares = crossAspects.filter((x) => x.aspect === "square");

  return {
    ok: true,
    engine: "astronomy-engine (VSOP87/ELP2000) Synastry Geometry",
    deterministic: true,
    llmUsed: false,
    personA: {
      name: String(pAIn.full_name || pAIn.name || "Person A").trim(),
      birthDate: dateA,
      city: cityA || "UTC",
      resolvedTimezone: tzA,
      sun: sunA,
      moon: moonA,
      dominantElement: sumA.dominantElement,
      elementCounts: sumA.elements
    },
    personB: {
      name: String(pBIn.full_name || pBIn.name || "Person B").trim(),
      birthDate: dateB,
      city: cityB || "UTC",
      resolvedTimezone: tzB,
      sun: sunB,
      moon: moonB,
      dominantElement: sumB.dominantElement,
      elementCounts: sumB.elements
    },
    elementChemistry: {
      outerSunToSun: { elements: [sunA?.element, sunB?.element], relation: classifyElementPair(sunA?.element, sunB?.element) },
      innerMoonToMoon: { elements: [moonA?.element, moonB?.element], relation: classifyElementPair(moonA?.element, moonB?.element) },
      crossOuterAToInnerB: { elements: [sunA?.element, moonB?.element], relation: classifyElementPair(sunA?.element, moonB?.element) },
      crossOuterBToInnerA: { elements: [sunB?.element, moonA?.element], relation: classifyElementPair(sunB?.element, moonA?.element) }
    },
    aspectSummary: {
      totalCrossAspects: crossAspects.length,
      harmonicFlowCount: harmonicFlow.length,
      balancingOppositionCount: balancing180.length,
      growthSquareCount: growthSquares.length
    },
    topCrossAspects: crossAspects.slice(0, 18),
    balancingClusters180: balancing180.slice(0, 6)
  };
}
