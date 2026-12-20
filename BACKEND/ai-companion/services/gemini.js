import { SYSTEM_PROMPT } from "../prompts/companion.js";

export class MissingApiKeyError extends Error {
  constructor() {
    super("The AI is not set up yet. Add the API key to .env.");
    this.name = "MissingApiKeyError";
    this.status = 500;
  }
}

export class GeminiApiError extends Error {
  constructor(message, status, errorDetail) {
    super(message);
    this.name = "GeminiApiError";
    this.status = status;
    this.error = errorDetail;
  }
}

const FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-flash-lite-latest",
];

function isRetryableStatus(status) {
  return status === 429 || status === 503 || status === 500;
}

async function callModel(model, apiKey, contents) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const body = {
    systemInstruction: {
      parts: [{ text: SYSTEM_PROMPT }],
    },
    contents,
    generationConfig: {
      maxOutputTokens: 450,
    },
  };

  // Only set thinkingBudget on gemini-2.5-flash (lite/3.x reject it with 400 INVALID_ARGUMENT)
  if (model === "gemini-2.5-flash") {
    body.generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errMsg = data?.error?.message || `Gemini API returned HTTP ${response.status}`;
    throw new GeminiApiError(errMsg, response.status, data?.error || null);
  }

  const reply = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || "")
    .join("")
    .trim();

  if (!reply) {
    throw new GeminiApiError("Empty response from Gemini API", 502, data || null);
  }

  return reply;
}

export async function generateReply(messages) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new MissingApiKeyError();
  }

  const primaryModel = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash";
  const modelsToTry = [
    primaryModel,
    ...FALLBACK_MODELS.filter((m) => m !== primaryModel),
  ];

  // Convert chat history to Gemini's contents format
  const contents = messages.map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));

  let lastError = null;
  for (const model of modelsToTry) {
    try {
      const reply = await callModel(model, apiKey, contents);
      if (model !== primaryModel) {
        console.log(`[Manam AI Companion] Replied using fallback model: ${model}`);
      }
      return reply;
    } catch (err) {
      lastError = err;
      // Retry on transient overload / rate limit / model-specific errors
      if (isRetryableStatus(err?.status)) {
        console.warn(
          `[Manam AI Companion] Model ${model} failed (HTTP ${err.status}), trying next fallback...`
        );
        continue;
      }
      // If it's a thinkingConfig unsupported error on a specific model, retry next
      if (err?.status === 400 && /thinking/i.test(err?.message || "")) {
        continue;
      }
      throw err;
    }
  }

  throw lastError || new GeminiApiError("All Gemini models failed", 502, null);
}
