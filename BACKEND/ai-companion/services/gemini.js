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

export async function generateReply(messages) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new MissingApiKeyError();
  }

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  // Convert chat history to Gemini's contents format
  const contents = messages.map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents,
      generationConfig: {
        maxOutputTokens: 400,
      },
    }),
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
