import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MongoClient } from "mongodb";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MEME_DIR = path.resolve(__dirname, "../../MEME DATASET");
const URI = process.env.MONGODB_URI?.trim() || "mongodb://127.0.0.1:27017";
const DB_NAME = process.env.MONGODB_DB?.trim() || "MANAM_db";

const JSON_FILES = [
  "angry.json",
  "depression.json",
  "happy.json",
  "heart_broken.json",
  "sad.json",
  "shocked.json",
];

const MOOD_MAP = {
  angry: "stressed",
  depression: "sad",
  happy: "happy",
  heart_broken: "sad",
  sad: "sad",
  shocked: "anxious",
};

const client = new MongoClient(URI);
await client.connect();
const db = client.db(DB_NAME);
const col = db.collection("memes");

await col.createIndex({ category: 1, id: 1 }, { unique: true });

let processed = 0;
for (const file of JSON_FILES) {
  const fullPath = path.join(MEME_DIR, file);
  if (!fs.existsSync(fullPath)) continue;
  const memes = JSON.parse(fs.readFileSync(fullPath, "utf8"));
  for (const m of memes) {
    await col.updateOne(
      { category: m.category, id: m.id },
      {
        $setOnInsert: {
          ...m,
          source_file: file,
          mood: MOOD_MAP[m.category] || "any",
          topics: ["general"],
        },
      },
      { upsert: true }
    );
  }
  processed += memes.length;
  console.log(`${file}: ${memes.length} memes processed`);
}

console.log("Total processed:", processed);
console.log("Total in DB:", await col.countDocuments());
await client.close();
