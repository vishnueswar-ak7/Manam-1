import { ObjectId } from "mongodb";
import { getMemesCollection } from "../db.js";
import { ALLOWED_MOODS, ALLOWED_TOPICS } from "./context.js";

function sanitizeObjectIds(ids) {
  if (!Array.isArray(ids)) return [];
  const valid = [];
  for (const id of ids.slice(-100)) {
    // Reject non-strings (prevents NoSQL injection like {"$ne": null})
    if (typeof id !== "string") continue;
    if (ObjectId.isValid(id) && String(new ObjectId(id)) === id) {
      valid.push(new ObjectId(id));
    }
  }
  return valid;
}

function getDisallowedMoods(mood) {
  if (mood === "happy") return ["sad"];
  if (mood === "sad") return ["happy"];
  return [];
}

function formatMeme(doc) {
  if (!doc) return null;
  const rawUrl = doc.imageUrl || doc.image_url || doc.url || doc.image || "";
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return null;

  // Never send huge base64 strings directly inside chat JSON responses
  if (rawUrl.startsWith("data:") && rawUrl.length > 1000) {
    return null;
  }

  let imageUrl = rawUrl.trim();
  if (!/^https?:\/\//i.test(imageUrl)) {
    const cleanPath = imageUrl.replace(/\\/g, "/").replace(/^\/+/, "");
    // Prevent directory traversal
    if (cleanPath.includes("..")) return null;
    const port = Number(process.env.PORT) || 5000;
    imageUrl = `http://localhost:${port}/memes/${cleanPath}`;
  }

  return {
    id: String(doc._id),
    imageUrl,
    caption: typeof doc.caption === "string" && doc.caption.trim()
      ? doc.caption.trim()
      : typeof doc.title === "string" && doc.title.trim()
        ? doc.title.trim()
        : doc.category
          ? `A little ${doc.category.replace("_", " ")} meme break`
          : "Manam meme break",
    mood: typeof doc.mood === "string" ? doc.mood : "any",
  };
}

async function sampleMatch(collection, matchFilter) {
  const docs = await collection
    .aggregate([{ $match: matchFilter }, { $sample: { size: 1 } }])
    .toArray();
  return docs[0] || null;
}

export async function pickMemeDetailed(topics = [], mood = "any", excludeIds = []) {
  try {
    const safeTopics = Array.isArray(topics)
      ? topics.filter((t) => typeof t === "string" && ALLOWED_TOPICS.includes(t))
      : [];
    const safeMood =
      typeof mood === "string" && ALLOWED_MOODS.includes(mood) ? mood : "any";
    const safeExclude = sanitizeObjectIds(excludeIds);
    const disallowedMoods = getDisallowedMoods(safeMood);
    const nonClashingMoodFilter =
      disallowedMoods.length > 0 ? { mood: { $nin: disallowedMoods } } : {};

    const collection = await getMemesCollection();
    const excludeFilter = safeExclude.length > 0 ? { _id: { $nin: safeExclude } } : {};

    // Count total matching memes for debug logging
    const baseCountFilter =
      safeMood && safeMood !== "any" ? { mood: safeMood } : nonClashingMoodFilter;
    const matchCount = await collection.countDocuments(baseCountFilter);

    // 1. Exact topic + mood
    if (safeTopics.length > 0 && safeMood && safeMood !== "any") {
      const doc = await sampleMatch(collection, {
        $or: [{ topics: { $in: safeTopics } }, { category: { $in: safeTopics } }],
        mood: safeMood,
        ...excludeFilter,
      });
      if (doc) return { meme: formatMeme(doc), matchCount, reason: "matched: topic+mood" };
    }

    // 2. Mood only
    if (safeMood && safeMood !== "any") {
      const doc = await sampleMatch(collection, {
        mood: safeMood,
        ...excludeFilter,
      });
      if (doc) return { meme: formatMeme(doc), matchCount, reason: "matched: mood" };
    }

    // 3. Topic only (never clashing mood)
    if (safeTopics.length > 0) {
      const doc = await sampleMatch(collection, {
        $or: [{ topics: { $in: safeTopics } }, { category: { $in: safeTopics } }],
        ...nonClashingMoodFilter,
        ...excludeFilter,
      });
      if (doc) return { meme: formatMeme(doc), matchCount, reason: "matched: topic" };
    }

    // 4. General with non-clashing mood
    const generalDoc = await sampleMatch(collection, {
      $or: [{ topics: "general" }, { category: "general" }],
      ...nonClashingMoodFilter,
      ...excludeFilter,
    });
    if (generalDoc) return { meme: formatMeme(generalDoc), matchCount, reason: "matched: general" };

    // 5. Pool exhausted for this mood -> reset only this mood's pool (drop $nin)
    if (safeExclude.length > 0 && safeMood && safeMood !== "any") {
      const resetDoc = await sampleMatch(collection, { mood: safeMood });
      if (resetDoc) return { meme: formatMeme(resetDoc), matchCount, reason: "matched: pool-reset" };
      return { meme: null, matchCount, reason: "blocked: all matches already seen" };
    }

    return { meme: null, matchCount, reason: "blocked: no match in MongoDB" };
  } catch (err) {
    console.error("[Manam AI Companion] Meme lookup failed:", err.message);
    return { meme: null, matchCount: 0, reason: "blocked: db error" };
  }
}

export async function pickMeme(topics = [], mood = "any", excludeIds = []) {
  const { meme } = await pickMemeDetailed(topics, mood, excludeIds);
  return meme;
}
