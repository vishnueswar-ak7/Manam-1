import { Router } from "express";
import { chatRateLimiter } from "../middleware/rateLimit.js";
import { checkCrisis, CRISIS_REPLY } from "../services/safety.js";
import { generateReply, MissingApiKeyError } from "../services/gemini.js";
import { detectContext } from "../services/context.js";
import { pickMemeDetailed } from "../services/memes.js";
import {
  MEME_EVERY_N_REPLIES,
  MIN_REPLIES_BETWEEN_MEMES,
  ALWAYS_SEND_WHEN_ASKED,
} from "../config/memes.js";

const ASKED_FOR_MEME_RE = /\b(meme|memes|joke|funny|laugh|cheer me up)\b/i;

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

  if (
    status === 429 ||
    msg.includes("quota") ||
    msg.includes("rate limit") ||
    detailStatus === "resource_exhausted"
  ) {
    return {
      httpStatus: 429,
      userMessage: "Manam needs a short break, try again in a minute.",
    };
  }

  if (
    msg.includes("billing") ||
    (status === 400 && msg.includes("api key")) ||
    status === 401 ||
    status === 403 ||
    msg.includes("api_key_invalid") ||
    msg.includes("api key not valid") ||
    msg.includes("suspended")
  ) {
    return {
      httpStatus: 502,
      userMessage: "The AI is not set up correctly.",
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
    console.log("[Manam Meme Debug]", {
      mood: "crisis",
      topics: ["general"],
      meme_ok: false,
      replyCount: messages.filter((m) => m.role === "assistant").length,
      repliesSinceLastMeme: req.body?.repliesSinceLastMeme ?? null,
      decision: "blocked: safety",
      matchCount: 0,
    });
    return res.json({ reply: CRISIS_REPLY, crisis: true, meme: null });
  }

  try {
    // Ensure the conversation sent to the model starts with a user message.
    const firstUserIndex = messages.findIndex((m) => m.role === "user");
    const apiMessages = firstUserIndex >= 0 ? messages.slice(firstUserIndex) : messages;
    const reply = await generateReply(apiMessages);

    const memesEnabled = req.body?.memesEnabled !== false;
    const userMessageCount = apiMessages.filter((m) => m.role === "user").length;
    const seenMemeIds = Array.isArray(req.body?.seenMemeIds) ? req.body.seenMemeIds : [];
    const askedForMeme =
      req.body?.wantMeme === true || ASKED_FOR_MEME_RE.test(lastUserMessage);

    const rawRepliesSince = req.body?.repliesSinceLastMeme;
    const repliesSinceLastMeme =
      typeof rawRepliesSince === "number" && Number.isFinite(rawRepliesSince) && rawRepliesSince >= 0
        ? Math.floor(rawRepliesSince)
        : null;

    const lastMemeMood =
      typeof req.body?.lastMemeMood === "string" ? req.body.lastMemeMood : null;
    const lastMemeTopics = Array.isArray(req.body?.lastMemeTopics)
      ? req.body.lastMemeTopics.filter((t) => typeof t === "string")
      : [];

    let context = { mood: "normal", topics: ["general"], meme_ok: false };
    let meme = null;
    let decision = "";
    let matchCount = 0;

    // Meme step is completely isolated so a meme or MongoDB error NEVER breaks chat replies.
    try {
      context = await detectContext(apiMessages);

      if (!memesEnabled) {
        decision = "blocked: memes off";
      } else if (!context.meme_ok) {
        decision = "blocked: safety";
      } else {
        const moodChanged = Boolean(lastMemeMood && lastMemeMood !== context.mood);
        const topicChanged =
          lastMemeTopics.length > 0 &&
          context.topics.some((t) => t !== "general" && !lastMemeTopics.includes(t));

        const hasClearTopicOrMood =
          context.mood !== "normal" || context.topics.some((t) => t !== "general");

        const isTwoInARow =
          repliesSinceLastMeme !== null && repliesSinceLastMeme < MIN_REPLIES_BETWEEN_MEMES;
        const blockedByGap = isTwoInARow && !moodChanged && !topicChanged && !askedForMeme;

        const firstReplyFit = userMessageCount === 1 && hasClearTopicOrMood;
        const positiveMoodHit =
          context.mood === "happy" &&
          (repliesSinceLastMeme === null || repliesSinceLastMeme >= 1 || moodChanged);
        const intervalHit =
          repliesSinceLastMeme !== null
            ? repliesSinceLastMeme >= MEME_EVERY_N_REPLIES - 1
            : userMessageCount % MEME_EVERY_N_REPLIES === 1;

        if (blockedByGap) {
          decision = "blocked: two in a row";
        } else if (
          (ALWAYS_SEND_WHEN_ASKED && askedForMeme) ||
          moodChanged ||
          topicChanged ||
          firstReplyFit ||
          positiveMoodHit ||
          intervalHit
        ) {
          const result = await pickMemeDetailed(context.topics, context.mood, seenMemeIds);
          meme = result.meme;
          matchCount = result.matchCount;
          decision = result.reason;
        } else {
          decision = "blocked: every-N rule";
        }
      }
    } catch (memeErr) {
      decision = "blocked: meme error";
      meme = null;
      console.error("[Manam AI Companion] Meme step error:", memeErr?.message);
    }

    console.log("[Manam Meme Debug]", {
      mood: context.mood,
      topics: context.topics,
      meme_ok: context.meme_ok,
      replyCount: userMessageCount,
      repliesSinceLastMeme,
      decision,
      matchCount,
    });

    return res.json({ reply, crisis: false, meme });
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return res.status(500).json({ error: err.message });
    }

    console.error("[Manam AI Companion] AI service error:", {
      status: err?.status,
      message: err?.message,
      error: err?.error,
      stack: err?.stack,
    });

    const { httpStatus, userMessage } = classifyAiError(err);
    return res.status(httpStatus).json({ error: userMessage });
  }
});

export default router;
