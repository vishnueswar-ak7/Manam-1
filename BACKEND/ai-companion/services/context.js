export const ALLOWED_MOODS = [
  "happy",
  "normal",
  "stressed",
  "sad",
  "tired",
  "anxious",
  "any",
];

export const ALLOWED_TOPICS = [
  "exams",
  "sleep",
  "hostel",
  "loneliness",
  "motivation",
  "friends",
  "procrastination",
  "celebration",
  "wins",
  "general",
];

const TOPIC_KEYWORDS = {
  exams: ["exam", "exams", "test", "internal", "internals", "arrear", "semester", "marks", "grade", "study", "studying", "syllabus", "viva", "lab", "record", "assignment"],
  sleep: ["sleep", "sleeping", "insomnia", "tired", "sleepy", "exhausted", "2 am", "3 am", "late night", "all-nighter", "nap", "wake up"],
  hostel: ["hostel", "roommate", "mess food", "warden", "dorm", "campus", "pg", "homesick", "home"],
  loneliness: ["lonely", "alone", "miss home", "no friends", "left out", "isolated"],
  motivation: ["motivation", "motivated", "give up", "lazy", "stuck", "focus", "discipline", "goal"],
  friends: ["friend", "friends", "macha", "gang", "squad", "crush", "bestie", "buddy", "bro"],
  procrastination: ["procrastinat", "putting off", "scrolling", "reels", "youtube", "delay", "tomorrow", "avoiding"],
  celebration: ["party", "celebrate", "celebration", "treat", "semma", "mass", "yay", "woohoo", "santhosham"],
  wins: ["good marks", "full marks", "passed", "topped", "win", "won", "proud", "achieved", "selected", "placed"],
};

const MOOD_KEYWORDS = {
  happy: ["happy", "great", "awesome", "yay", "passed", "excited", "good marks", "full marks", "party", "won", "celebrate", "cheer", "semma", "mass", "super", "santhosham", "amazing", "best day"],
  stressed: ["stress", "stressed", "overwhelm", "pressure", "panic", "deadline", "too much"],
  anxious: ["anxious", "anxiety", "nervous", "worried", "scared", "overthinking", "fear"],
  sad: ["sad", "down", "crying", "cry", "depressed", "hopeless", "empty", "heartbroken", "lonely"],
  tired: ["tired", "exhausted", "burnout", "burned out", "sleepy", "drained", "fatigue"],
};

const SERIOUS_DISTRESS_PATTERNS = [
  /\b(abuse|abused|assault|violence|harass|bully|bullied)\b/i,
  /\b(died|death|passed away|funeral|grief|loss of|lost my)\b/i,
  /\b(hospital|disease|cancer|diagnosis|surgery|emergency|illness|sick badly)\b/i,
  /\b(self[- ]?harm|suicide|suicidal|kill myself|want to die|hurt myself)\b/i,
  /\b(can'?t breathe|panic attack|hopeless|worthless|nobody cares)\b/i,
];

export function detectContextFallback(messages) {
  const recent = (messages || []).slice(-4);
  const lastUserMsg = [...recent].reverse().find((m) => m.role === "user")?.content || "";
  const lastLower = lastUserMsg.toLowerCase();

  // Serious distress check — never send a meme
  if (SERIOUS_DISTRESS_PATTERNS.some((p) => p.test(lastUserMsg))) {
    return { mood: "sad", topics: ["general"], meme_ok: false };
  }

  // Detect mood primarily from the LATEST user message so mood shifts (e.g. stressed -> happy) are caught immediately
  let mood = "normal";
  for (const [m, words] of Object.entries(MOOD_KEYWORDS)) {
    if (words.some((w) => lastLower.includes(w))) {
      mood = m;
      break;
    }
  }

  // If latest message had no explicit mood keyword, look at recent user messages
  if (mood === "normal") {
    const userText = recent
      .filter((m) => m.role === "user")
      .map((m) => m.content)
      .join(" ")
      .toLowerCase();
    for (const [m, words] of Object.entries(MOOD_KEYWORDS)) {
      if (words.some((w) => userText.includes(w))) {
        mood = m;
        break;
      }
    }
  }

  const matchedTopics = [];
  for (const [topic, words] of Object.entries(TOPIC_KEYWORDS)) {
    if (words.some((w) => lastLower.includes(w))) {
      matchedTopics.push(topic);
    }
  }
  const topics = matchedTopics.length > 0 ? matchedTopics.slice(0, 3) : ["general"];

  // Avoid memes when user sounds heavily sad/anxious without asking for a cheer-up
  const askedToCheerUp = /cheer me up|meme|laugh|joke|funny/.test(lastLower);
  const memeOk = askedToCheerUp || (mood !== "sad" && mood !== "anxious");

  return { mood, topics, meme_ok: memeOk };
}

export function sanitizeContext(raw) {
  const mood = ALLOWED_MOODS.includes(raw?.mood) ? raw.mood : "normal";
  const rawTopics = Array.isArray(raw?.topics) ? raw.topics : [];
  const topics = [...new Set(rawTopics.filter((t) => ALLOWED_TOPICS.includes(t)))];
  if (topics.length === 0) topics.push("general");
  const meme_ok = Boolean(raw?.meme_ok);
  return { mood, topics, meme_ok };
}

export async function detectContext(messages) {
  return sanitizeContext(detectContextFallback(messages));
}
