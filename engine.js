import { runNatalChartSkill } from "./natal-engine.js";
import { callAiChat, hasAnyAiKey } from "./ai-failover.js";

async function enrichNatalWithGemini(report) {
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

  try {
    const res = await callAiChat({
      question: prompt,
      temperature: 0.6,
      maxTokens: 350,
      maxQuestionChars: 4000,
      timeoutMs: 7000,
      jsonMode: false
    });
    const aiNote = String(res.text || "").trim();
    if (!res.ok || !aiNote) return report;

    return {
      ...report,
      engine: `${report.engine} + ${res.model}`,
      aiWelcomeNote: aiNote
    };
  } catch {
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
    if (hasAnyAiKey()) {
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
