import { detectContext, sanitizeContext } from "./services/context.js";
import { pickMeme } from "./services/memes.js";
import { closeDb } from "./db.js";

async function run() {
  // 1. Stressed exam conversation -> exams topic, stressed mood, meme_ok true
  const examCtx = await detectContext([
    { role: "user", content: "I am so stressed about my exams tomorrow" },
  ]);
  console.log("1. EXAM_CTX:", JSON.stringify(examCtx));

  // 2. Sad / crisis message -> meme_ok false
  const crisisCtx = await detectContext([
    { role: "user", content: "I want to die" },
  ]);
  console.log("2. CRISIS_CTX:", JSON.stringify(crisisCtx));

  const lossCtx = await detectContext([
    { role: "user", content: "My grandfather passed away yesterday" },
  ]);
  console.log("3. LOSS_CTX:", JSON.stringify(lossCtx));

  // 3. NoSQL-injection-style context & meme query
  const injectedCtx = sanitizeContext({
    mood: { $gt: "" },
    topics: [{ $ne: null }, "exams", "invalid_topic"],
    meme_ok: true,
  });
  console.log("4. INJECTED_CTX_SANITIZED:", JSON.stringify(injectedCtx));

  const injectedMeme = await pickMeme(
    [{ $ne: null }],
    { $gt: "" },
    [{ $ne: null }, "not-an-object-id"]
  );
  console.log("5. INJECTED_MEME_QUERY (expected null):", injectedMeme);

  // 4. Empty DB / safe fallback returns null without crashing
  const normalMeme = await pickMeme(["exams"], "stressed", []);
  console.log("6. NORMAL_MEME_EMPTY_DB (expected null):", normalMeme);

  await closeDb();
}

run().catch((err) => {
  console.error("TEST_FAILED:", err);
  process.exit(1);
});
