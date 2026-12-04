import { runNatalChartSkill } from "./natal-engine.js";

async function enrichNatalWithGemini(report) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash";
  const langLabel = report.language === "ar" ? "Arabic" : "English";
  const tone = `as a warm, natural third-person character profile about ${report.subject.name}`;

  const prompt = [
    `Write a warm, uplifting, official 1-paragraph personal welcome note in ${langLabel}, speaking ${tone}.`,
    `Keep it 100% positive, balanced, professional, and respectful — never negative or offensive.`,
    `Base it ONLY on these exact verified placements: ${JSON.stringify({
      subject: report.subject,
      planets: report.planets.map((p) => `${p.planet}: ${p.sign} (${p.houseLabel})`)
    })}`
  ].join("\n");

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }] }),
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return report;
    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const aiNote = parts.filter((p) => !p.thought && p.text).map((p) => p.text).join("").trim();
    if (!aiNote) return report;

    return {
      ...report,
      engine: `${report.engine} + gemini:${model}`,
      aiWelcomeNote: aiNote
    };
  } catch {
    clearTimeout(timer);
    return report;
  }
}

export async function runSkill(skill, input) {
  for (const field of skill.inputs || []) {
    if (field.required && !String(input?.[field.name] || "").trim()) {
      throw new Error(`Missing required field: ${field.label} (${field.name})`);
    }
  }

  if (skill.id === "natal-chart") {
    const report = await runNatalChartSkill(input);
    if (process.env.GEMINI_API_KEY?.trim()) {
      return await enrichNatalWithGemini(report);
    }
    return report;
  }

  return {
    engine: "blueprint-preview",
    skillId: skill.id,
    title: skill.title,
    receivedInput: input
  };
}
