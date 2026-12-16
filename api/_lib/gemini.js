// Calls a Gemini Flash model, either directly through Google's API
// (GEMINI_API_KEY) or through OpenRouter (OPENROUTER_API_KEY). Server-side
// only: keys never leave this process.

const GOOGLE = "https://generativelanguage.googleapis.com/v1beta/models";
const OPENROUTER = "https://openrouter.ai/api/v1/chat/completions";

const useOpenRouter = () => Boolean(process.env.OPENROUTER_API_KEY);
export const hasKey = () => Boolean(process.env.OPENROUTER_API_KEY || process.env.GEMINI_API_KEY);

export class BlockedError extends Error {}

export function generateJSON(opts) {
  return useOpenRouter() ? viaOpenRouter(opts) : viaGoogle(opts);
}

async function viaGoogle({ system, prompt, schema, temperature = 0.8, maxOutputTokens = 1024 }) {
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const generationConfig = {
    responseMimeType: "application/json",
    responseSchema: schema,
    temperature,
    maxOutputTokens,
  };
  // 2.5 Flash thinks by default; for a chat game latency matters more.
  if (/^gemini-2\.5-flash/.test(model)) generationConfig.thinkingConfig = { thinkingBudget: 0 };

  const res = await fetch(`${GOOGLE}/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig,
    }),
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text().catch(() => "")).slice(0, 300)}`);

  const data = await res.json();
  if (data.promptFeedback?.blockReason) throw new BlockedError(data.promptFeedback.blockReason);
  const cand = data.candidates?.[0];
  if (cand?.finishReason === "SAFETY" || cand?.finishReason === "PROHIBITED_CONTENT") {
    throw new BlockedError(cand.finishReason);
  }
  const text = cand?.content?.parts?.map((p) => p.text || "").join("");
  if (!text) throw new Error(`Gemini returned no content (${cand?.finishReason || "unknown"})`);
  return JSON.parse(text);
}

// Gemini-style schema (OBJECT, STRING…) → strict JSON Schema.
function toJsonSchema(s) {
  const out = { ...s, type: s.type.toLowerCase() };
  if (s.items) out.items = toJsonSchema(s.items);
  if (s.properties) {
    out.properties = Object.fromEntries(Object.entries(s.properties).map(([k, v]) => [k, toJsonSchema(v)]));
    out.additionalProperties = false;
  }
  return out;
}

async function viaOpenRouter({ system, prompt, schema, temperature = 0.8, maxOutputTokens = 1024 }) {
  const res = await fetch(OPENROUTER, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "X-Title": "Rizz.com",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || "google/gemini-3.8-flash",
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_schema", json_schema: { name: "result", strict: true, schema: toJsonSchema(schema) } },
      reasoning: { effort: "low", exclude: true },
      temperature,
      max_tokens: maxOutputTokens + 2048,
    }),
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error(`OpenRouter ${res.status}: ${(await res.text().catch(() => "")).slice(0, 300)}`);

  const data = await res.json();
  if (data.error) throw new Error(`OpenRouter: ${JSON.stringify(data.error).slice(0, 300)}`);
  const choice = data.choices?.[0];
  if (choice?.finish_reason === "content_filter" || choice?.native_finish_reason === "SAFETY") {
    throw new BlockedError(choice.finish_reason);
  }
  const text = choice?.message?.content;
  if (!text) throw new Error(`OpenRouter returned no content (${choice?.finish_reason || "unknown"})`);
  // Some providers wrap JSON in a code fence despite json_schema mode.
  return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ""));
}
