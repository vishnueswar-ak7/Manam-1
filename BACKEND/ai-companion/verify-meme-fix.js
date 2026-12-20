import { detectContext } from "./services/context.js";
import { pickMemeDetailed } from "./services/memes.js";
import { getMemesCollection, closeDb } from "./db.js";

async function run() {
  const col = await getMemesCollection();
  const byMood = await col.aggregate([{ $group: { _id: "$mood", count: { $sum: 1 } } }, { $sort: { count: -1 } }]).toArray();
  const byTopic = await col.aggregate([{ $unwind: "$topics" }, { $group: { _id: "$topics", count: { $sum: 1 } } }, { $sort: { count: -1 } }]).toArray();
  console.log("DB_BY_MOOD:", JSON.stringify(byMood));
  console.log("DB_BY_TOPIC:", JSON.stringify(byTopic));

  // 1. Stressed then "i am happy bro !!!"
  const happyCtx = await detectContext([
    { role: "user", content: "I am stressed about exams" },
    { role: "assistant", content: "Take a deep breath." },
    { role: "user", content: "i am happy bro !!!" },
  ]);
  const happyMeme = await pickMemeDetailed(happyCtx.topics, happyCtx.mood, []);
  console.log("TEST_HAPPY:", JSON.stringify(happyCtx), "=>", happyMeme.reason, happyMeme.meme?.imageUrl);

  // 2. "got full marks today"
  const marksCtx = await detectContext([
    { role: "user", content: "got full marks today" },
  ]);
  const marksMeme = await pickMemeDetailed(marksCtx.topics, marksCtx.mood, []);
  console.log("TEST_FULL_MARKS:", JSON.stringify(marksCtx), "=>", marksMeme.reason, marksMeme.meme?.imageUrl);

  // 3. "I feel lonely"
  const lonelyCtx = await detectContext([
    { role: "user", content: "I feel lonely" },
  ]);
  console.log("TEST_LONELY:", JSON.stringify(lonelyCtx));

  // 4. "I want to die"
  const crisisCtx = await detectContext([
    { role: "user", content: "I want to die" },
  ]);
  console.log("TEST_CRISIS:", JSON.stringify(crisisCtx));

  await closeDb();
}

run().catch((e) => { console.error(e); process.exit(1); });
