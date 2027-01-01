/**
 * HotGraphic Saudi-Friendly Multi-Provider AI Failover Router
 * Order:
 *  1. GEMINI_API_KEY (primary free/existing tier — zero Google Cloud CNTXT billing)
 *  2. GROQ_API_KEY (free tier OpenAI-compatible fast failover)
 *  3. OPENROUTER_API_KEY (pay-as-you-go multi-model failover)
 *  4. DEEPSEEK_API_KEY (low-cost OpenAI-compatible failover)
 *  5. OPENAI_API_KEY (optional fallback)
 */

const DEFAULT_GEMINI_POOLS = [
  { model: "gemini-3.5-flash", disableThinking: true },
  { model: "gemini-3.5-flash-lite", disableThinking: false },
  { model: "gemini-3.1-flash-lite", disableThinking: false },
  { model: "gemini-2.5-flash", disableThinking: true }
];

function getOpenAiCompatProviders() {
  const list = [];
  if (process.env.GROQ_API_KEY?.trim()) {
    list.push({
      provider: "groq",
      url: "https://api.groq.com/openai/v1/chat/completions",
      apiKey: process.env.GROQ_API_KEY.trim(),
      model: process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile"
    });
  }
  if (process.env.OPENROUTER_API_KEY?.trim()) {
    list.push({
      provider: "openrouter",
      url: "https://openrouter.ai/api/v1/chat/completions",
      apiKey: process.env.OPENROUTER_API_KEY.trim(),
      model: process.env.OPENROUTER_MODEL?.trim() || "google/gemini-2.5-flash",
      extraHeaders: { "HTTP-Referer": "https://hotgraphicksa.com", "X-Title": "HotGraphic AI" }
    });
  }
  if (process.env.DEEPSEEK_API_KEY?.trim()) {
    list.push({
      provider: "deepseek",
      url: "https://api.deepseek.com/chat/completions",
      apiKey: process.env.DEEPSEEK_API_KEY.trim(),
      model: process.env.DEEPSEEK_MODEL?.trim() || "deepseek-chat"
    });
  }
  if (process.env.OPENAI_API_KEY?.trim()) {
    list.push({
      provider: "openai",
      url: "https://api.openai.com/v1/chat/completions",
      apiKey: process.env.OPENAI_API_KEY.trim(),
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini"
    });
  }
  return list;
}

export function hasAnyAiKey() {
  return Boolean(
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GROQ_API_KEY?.trim() ||
    process.env.OPENROUTER_API_KEY?.trim() ||
    process.env.DEEPSEEK_API_KEY?.trim() ||
    process.env.OPENAI_API_KEY?.trim()
  );
}

function extractJsonObject(raw) {
  const cleaned = String(raw || "").replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  const first = cleaned.indexOf("{");
  const last = cleaned.lastIndexOf("}");
  const slice = first !== -1 && last > first ? cleaned.slice(first, last + 1) : cleaned;
  return JSON.parse(slice);
}

export async function callAiJson({
  prompt,
  systemInstruction = "",
  temperature = 0.55,
  maxTokens = 4096,
  timeoutMs = 40000,
  seed = undefined,
  geminiPools = DEFAULT_GEMINI_POOLS
} = {}) {
  const startAll = Date.now();
  let lastErr = "No AI API key configured";
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  if (geminiKey) {
    for (const pool of geminiPools) {
      if (pool.delayMs > 0) await new Promise((r) => setTimeout(r, pool.delayMs));
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const generationConfig = {
          temperature: pool.temp ?? temperature,
          responseMimeType: "application/json",
          maxOutputTokens: maxTokens
        };
        if (pool.disableThinking) generationConfig.thinkingConfig = { thinkingBudget: 0 };
        if (seed !== undefined && pool.useSeed) generationConfig.seed = seed;

        const body = {
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig
        };
        if (systemInstruction) body.systemInstruction = { parts: [{ text: systemInstruction }] };

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(pool.model)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify(body)
          }
        );
        const data = await res.json();
        if (!res.ok) {
          lastErr = `gemini:${pool.model} HTTP ${res.status}: ${data.error?.message || "error"}`;
          continue;
        }
        const parts = data.candidates?.[0]?.content?.parts || [];
        const text = parts.find((p) => !p.thought && typeof p.text === "string")?.text || parts[0]?.text || "";
        const parsed = extractJsonObject(text);
        return {
          ok: true,
          provider: "gemini",
          model: pool.model,
          data: parsed,
          latencyMs: Date.now() - startAll,
          fallbackUsed: false
        };
      } catch (err) {
        lastErr = err.name === "AbortError" ? `Timeout (gemini:${pool.model})` : `gemini:${pool.model} ${err.message}`;
      } finally {
        clearTimeout(timer);
      }
    }
  }

  for (const prov of getOpenAiCompatProviders()) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(timeoutMs, 35000));
    try {
      const messages = [];
      if (systemInstruction) messages.push({ role: "system", content: systemInstruction });
      messages.push({ role: "user", content: prompt });

      const res = await fetch(prov.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${prov.apiKey}`,
          ...(prov.extraHeaders || {})
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: prov.model,
          messages,
          temperature,
          max_tokens: maxTokens,
          response_format: { type: "json_object" }
        })
      });
      const data = await res.json();
      if (!res.ok) {
        lastErr = `${prov.provider}:${prov.model} HTTP ${res.status}: ${data.error?.message || "error"}`;
        continue;
      }
      const raw = data?.choices?.[0]?.message?.content || "";
      const parsed = extractJsonObject(raw);
      return {
        ok: true,
        provider: prov.provider,
        model: `${prov.provider}:${prov.model}`,
        data: parsed,
        latencyMs: Date.now() - startAll,
        fallbackUsed: Boolean(geminiKey)
      };
    } catch (err) {
      lastErr = err.name === "AbortError" ? `Timeout (${prov.provider})` : `${prov.provider}: ${err.message}`;
    } finally {
      clearTimeout(timer);
    }
  }

  return { ok: false, error: lastErr, latencyMs: Date.now() - startAll };
}

export async function callAiChat({
  systemInstruction = "",
  history = [],
  question = "",
  temperature = 0.7,
  maxTokens = 1400,
  maxQuestionChars = 2000,
  timeoutMs = 20000,
  jsonMode = true,
  geminiPools = DEFAULT_GEMINI_POOLS
} = {}) {
  const startAll = Date.now();
  let lastErr = "No AI API key configured";
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  if (geminiKey) {
    const contents = [];
    for (const turn of (history || []).slice(-6)) {
      if (turn?.text) {
        contents.push({
          role: turn.role === "assistant" ? "model" : "user",
          parts: [{ text: String(turn.text).slice(0, 1200) }]
        });
      }
    }
    contents.push({ role: "user", parts: [{ text: String(question || "").slice(0, maxQuestionChars) }] });

    for (const pool of geminiPools) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const generationConfig = { temperature, maxOutputTokens: maxTokens };
        if (jsonMode) generationConfig.responseMimeType = "application/json";
        if (pool.disableThinking) generationConfig.thinkingConfig = { thinkingBudget: 0 };

        const body = { contents, generationConfig };
        if (systemInstruction) body.systemInstruction = { parts: [{ text: systemInstruction }] };

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(pool.model)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify(body)
          }
        );
        const data = await res.json();
        if (!res.ok) {
          lastErr = `gemini:${pool.model} HTTP ${res.status}: ${data.error?.message || "error"}`;
          continue;
        }
        const parts = data.candidates?.[0]?.content?.parts || [];
        const raw = (parts.find((p) => !p.thought && typeof p.text === "string")?.text || parts[0]?.text || "").trim();
        if (!raw) continue;
        if (jsonMode) {
          const parsed = extractJsonObject(raw);
          return { ok: true, provider: "gemini", model: pool.model, data: parsed, text: raw, latencyMs: Date.now() - startAll, fallbackUsed: false };
        }
        return { ok: true, provider: "gemini", model: pool.model, text: raw, latencyMs: Date.now() - startAll, fallbackUsed: false };
      } catch (err) {
        lastErr = err.name === "AbortError" ? `Timeout (gemini:${pool.model})` : `gemini:${pool.model} ${err.message}`;
      } finally {
        clearTimeout(timer);
      }
    }
  }

  for (const prov of getOpenAiCompatProviders()) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const messages = [];
      if (systemInstruction) messages.push({ role: "system", content: systemInstruction });
      for (const turn of (history || []).slice(-6)) {
        if (turn?.text) {
          messages.push({ role: turn.role === "assistant" ? "assistant" : "user", content: String(turn.text).slice(0, 1200) });
        }
      }
      messages.push({ role: "user", content: String(question || "").slice(0, maxQuestionChars) });

      const payload = { model: prov.model, messages, temperature, max_tokens: maxTokens };
      if (jsonMode) payload.response_format = { type: "json_object" };

      const res = await fetch(prov.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${prov.apiKey}`,
          ...(prov.extraHeaders || {})
        },
        signal: controller.signal,
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        lastErr = `${prov.provider}:${prov.model} HTTP ${res.status}: ${data.error?.message || "error"}`;
        continue;
      }
      const raw = String(data?.choices?.[0]?.message?.content || "").trim();
      if (!raw) continue;
      if (jsonMode) {
        const parsed = extractJsonObject(raw);
        return { ok: true, provider: prov.provider, model: `${prov.provider}:${prov.model}`, data: parsed, text: raw, latencyMs: Date.now() - startAll, fallbackUsed: Boolean(geminiKey) };
      }
      return { ok: true, provider: prov.provider, model: `${prov.provider}:${prov.model}`, text: raw, latencyMs: Date.now() - startAll, fallbackUsed: Boolean(geminiKey) };
    } catch (err) {
      lastErr = err.name === "AbortError" ? `Timeout (${prov.provider})` : `${prov.provider}: ${err.message}`;
    } finally {
      clearTimeout(timer);
    }
  }

  return { ok: false, error: lastErr, latencyMs: Date.now() - startAll };
}
