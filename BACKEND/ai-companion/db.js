import { MongoClient } from "mongodb";

let client = null;
let dbInstance = null;
let connectingPromise = null;

export async function getDb() {
  if (dbInstance) return dbInstance;
  if (connectingPromise) return connectingPromise;

  const uri = process.env.MONGODB_URI?.trim() || "mongodb://127.0.0.1:27017";
  const dbName = process.env.MONGODB_DB?.trim() || "MANAM_db";

  connectingPromise = (async () => {
    try {
      const nextClient = new MongoClient(uri, {
        serverSelectionTimeoutMS: 3000,
      });
      await nextClient.connect();
      client = nextClient;
      dbInstance = client.db(dbName);
      return dbInstance;
    } catch (err) {
      connectingPromise = null;
      throw err;
    }
  })();

  return connectingPromise;
}

export async function getMemesCollection() {
  const db = await getDb();
  return db.collection("memes");
}

export async function ensureMemeIndexes() {
  try {
    const col = await getMemesCollection();
    await col.createIndex({ mood: 1 });
    await col.createIndex({ topics: 1 });
  } catch (err) {
    console.error("[Manam AI Companion] Could not create meme indexes:", err.message);
  }
}

export async function closeDb() {
  if (client) {
    await client.close().catch(() => {});
    client = null;
    dbInstance = null;
    connectingPromise = null;
  }
}
