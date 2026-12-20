import path from "node:path";
import { fileURLToPath } from "node:url";
import "dotenv/config";
import express from "express";
import cors from "cors";
import chatRouter from "./routes/chat.js";
import { ensureMemeIndexes } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MEMES_STATIC_DIR = path.resolve(__dirname, "../../MEME DATASET");

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    methods: ["GET", "POST"],
  })
);
app.use(express.json({ limit: "20kb" }));
app.use(
  "/memes",
  express.static(MEMES_STATIC_DIR, {
    dotfiles: "ignore",
    index: false,
  })
);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "manam-ai-companion" });
});

app.use("/api/chat", chatRouter);

app.use((err, _req, res, next) => {
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ error: "That message payload is too large." });
  }
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON in request body." });
  }
  return next(err);
});

app.listen(PORT, () => {
  console.log(`Manam AI Companion backend running on http://localhost:${PORT}`);
  ensureMemeIndexes();
});
