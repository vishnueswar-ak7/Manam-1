/* Manam Videos: questions -> category -> curated videos.
   Runs on the device. This is NOT a diagnosis. It only points to self-help videos that may fit.

   To make a video play inside Manam, add videoId (the 11 characters after "v=" in a YouTube link).
   Without videoId the feed shows a "Watch on YouTube" card that opens a search for the topic. */

export const youtubeUrl = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const ANSWER_OPTIONS = ["Not at all", "Several days", "More than half the days", "Nearly every day"];

export const QUESTIONS = [
  { id: "sad1", category: "low-mood", text: "I felt down, empty or hopeless." },
  { id: "sad2", category: "low-mood", text: "I lost interest in things I usually enjoy." },
  { id: "anx1", category: "anxiety", text: "I felt nervous, anxious or on edge." },
  { id: "anx2", category: "anxiety", text: "I could not stop or control my worrying." },
  { id: "str1", category: "stress", text: "I felt overwhelmed by exams, assignments or deadlines." },
  { id: "str2", category: "stress", text: "I worried I would not be able to cope with my studies." },
  { id: "lon1", category: "loneliness", text: "I felt alone or left out." },
  { id: "lon2", category: "loneliness", text: "I had nobody to talk to when I needed someone." },
  { id: "slp1", category: "sleep", text: "I had trouble sleeping, or slept far too much." },
  { id: "slp2", category: "sleep", text: "I felt tired or low on energy." },
  { id: "safe", category: "safety", text: "I had thoughts of hurting myself." },
];

export const CATEGORIES = {
  "low-mood": {
    label: "Low mood",
    topics: [
      { title: "What to do when you feel low", tag: "Support", query: "what to do when you feel low" },
      { title: "Gentle yoga for a heavy day", tag: "Movement", query: "gentle yoga for sad days" },
      { title: "Small steps to feel a little better", tag: "Habits", query: "small steps to feel better when sad" },
      { title: "Comforting lo-fi to sit with your thoughts", tag: "Music", query: "comforting lofi music" },
    ],
    tips: [{ text: "Talking helps. Your AI Companion listens without judgement.", go: "AI Companion" }],
  },
  anxiety: {
    label: "Anxiety",
    topics: [
      { title: "5-4-3-2-1 grounding technique", tag: "Grounding", query: "5 4 3 2 1 grounding technique" },
      { title: "Calming breathing for anxiety", tag: "Breathing", query: "calming breathing for anxiety" },
      { title: "Understanding anxious thoughts", tag: "Understanding", query: "understanding anxious thoughts students" },
      { title: "Stop overthinking at night", tag: "Sleep", query: "how to stop overthinking at night" },
    ],
    tips: [{ text: "See how other students cope in the Community.", go: "Community" }],
  },
  stress: {
    label: "Stress and exam pressure",
    topics: [
      { title: "Exam stress: how to calm down fast", tag: "Exams", query: "exam stress calm down students" },
      { title: "Box breathing for quick stress relief", tag: "Breathing", query: "box breathing exercise stress relief" },
      { title: "A calm study plan for exam week", tag: "Study plan", query: "study plan for exam week students" },
      { title: "Fear of results: how to cope", tag: "Results", query: "how to cope with fear of exam results" },
      { title: "Guided body scan to release tension", tag: "Relax", query: "guided body scan release tension" },
    ],
    tips: [{ text: "Write your one next task in Sticky Notes.", go: "Sticky Notes" }],
  },
  loneliness: {
    label: "Loneliness",
    topics: [
      { title: "How to make friends in college", tag: "Friends", query: "how to make friends in college" },
      { title: "Dealing with loneliness as a student", tag: "Understanding", query: "how to deal with loneliness as a student" },
      { title: "Start conversations with confidence", tag: "Confidence", query: "how to start conversations confidently" },
      { title: "Uplifting music for a lonely day", tag: "Music", query: "uplifting music for a lonely day" },
    ],
    tips: [
      { text: "Other students feel this too. Read the anonymous Community.", go: "Community" },
      { text: "Want to talk it through? Your AI Companion is here.", go: "AI Companion" },
    ],
  },
  sleep: {
    label: "Tiredness and poor sleep",
    topics: [
      { title: "Sleep hygiene tips for students", tag: "Sleep", query: "sleep hygiene tips students" },
      { title: "10 minute power nap guide", tag: "Rest", query: "10 minute power nap guide" },
      { title: "Wind down for better sleep tonight", tag: "Wind down", query: "wind down routine better sleep" },
      { title: "Low-energy stretching at your desk", tag: "Movement", query: "desk stretches low energy" },
    ],
    tips: [],
  },
  general: {
    label: "General wellbeing",
    topics: [
      { title: "Simple daily habits for student mental health", tag: "Wellbeing", query: "daily habits student mental health" },
      { title: "How to build a calm study routine", tag: "Study", query: "calm study routine for students" },
      { title: "Guided 10 minute mindfulness for beginners", tag: "Mindfulness", query: "10 minute guided mindfulness beginners" },
    ],
    tips: [],
  },
};

const PRIORITY = ["low-mood", "anxiety", "stress", "loneliness", "sleep"];
const THRESHOLD = 3; // out of 6 per category (two questions, 0 to 3 each)

/* Add up each category's answers. Any answer above "Not at all" on the safety question puts support first. */
export function analyzeAnswers(answers) {
  const totals = {};
  for (const q of QUESTIONS) {
    if (q.category === "safety") continue;
    totals[q.category] = (totals[q.category] ?? 0) + (answers[q.id] ?? 0);
  }
  const ranked = PRIORITY.map((id) => ({ id, score: totals[id] ?? 0 }))
    .filter((r) => r.score >= THRESHOLD)
    .sort((a, b) => b.score - a.score); // stable: ties keep PRIORITY order
  return { crisis: (answers.safe ?? 0) > 0, ranked };
}

/* Feed order: topics the student found helpful first, dismissed ones removed. */
export function buildFeed(categoryId, weights, dismissed) {
  const topics = (CATEGORIES[categoryId] ?? CATEGORIES.general).topics;
  return topics
    .filter((t) => !dismissed.includes(t.query))
    .map((t, i) => ({ t, i, w: weights[t.query] ?? 1 }))
    .sort((a, b) => b.w - a.w || a.i - b.i)
    .map((x) => x.t);
}
