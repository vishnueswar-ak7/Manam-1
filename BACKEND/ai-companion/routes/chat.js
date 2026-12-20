import { Router } from "express";
import { chatRateLimiter } from "../middleware/rateLimit.js";
import { checkCrisis, CRISIS_REPLY } from "../services/safety.js";
import { generateReply, MissingApiKeyError } from "../services/gemini.js";

const router = Router();
const VALID_ROLES = new Set(["user", "assistant"]);
const MAX_MESSAGES = 20;
const MAX_LENGTH = 1000;

function validateAndSanitizeMessages(raw) {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { error: "Please send at least one message." };
  }

  const sanitized = [];
  for (const msg of raw) {
    if (!msg || typeof msg !== "object") {
      return { error: "Each message must be an object with role and content." };
    }
    if (!VALID_ROLES.has(msg.role)) {
      return { error: 'Each message role must be "user" or "assistant".' };
    }
    if (typeof msg.content !== "string") {
      return { error: "Message content must be text." };
    }
    const content = msg.content.trim().slice(0, MAX_LENGTH);
    if (!content) {
      return { error: "Messages cannot be empty." };
    }
    sanitized.push({ role: msg.role, content });
  }

  const trimmed = sanitized.slice(-MAX_MESSAGES);
  if (trimmed[trimmed.length - 1].role !== "user") {
    return { error: "The conversation must end with a user message." };
  }

  return { messages: trimmed };
}

function classifyAiError(err) {
  const status = err?.status;
  const msg = (err?.message || "").toLowerCase();
  const detailStatus = (err?.error?.status || "").toLowerCase();

  if (status === 429 || detailStatus === "resource_exhausted" && msg.includes("rate")) {
    return {
      httpStatus: 429,
      userMessage: "Manam is getting a lot of requests right now. Please try again in a moment.",
    };
  }

  if (
    msg.includes("quota") ||
    msg.includes("billing") ||
    detailStatus === "resource_exhausted"
  ) {
    return {
      httpStatus: 502,
      userMessage:
        "The AI service quota or billing limit was reached. Please check your Gemini API quota or billing.",
    };
  }

  if (
    status === 400 && msg.includes("api key") ||
    status === 401 ||
    status === 403 ||
    msg.includes("api_key_invalid") ||
    msg.includes("api key not valid") ||
    msg.includes("suspended")
  ) {
    return {
      httpStatus: 502,
      userMessage:
        "The AI API key is invalid or inactive. Please update GEMINI_API_KEY in .env.",
    };
  }

  return {
    httpStatus: 502,
    userMessage: "I'm having a tiny hiccup right now. Please try again in a moment.",
  };
}

router.post("/", chatRateLimiter, async (req, res) => {
  const { messages, error } = validateAndSanitizeMessages(req.body?.messages);
  if (error) {
    return res.status(400).json({ error });
  }

  const lastUserMessage = messages[messages.length - 1].content;
  if (checkCrisis(lastUserMessage)) {
    return res.json({ reply: CRISIS_REPLY, crisis: true });
  }

  try {
    // Ensure the conversation sent to the model starts with a user message.
    const firstUserIndex = messages.findIndex((m) => m.role === "user");
    const apiMessages = firstUserIndex >= 0 ? messages.slice(firstUserIndex) : messages;
    const reply = await generateReply(apiMessages);
    return res.json({ reply, crisis: false });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return res.status(500).json({ error: err.message });
    }

    console.error("[Manam AI Companion] AI service error:", {
      status: err?.status,
      message: err?.message,
      error: err?.error,
    });

    const { httpStatus, userMessage } = classifyAiError(err);
    return res.status(httpStatus).json({ error: userMessage });
  }
});

export default router;
