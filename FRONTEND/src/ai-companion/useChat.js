import { useEffect, useState } from "react";
import { sendChatMessages } from "./api";

const STORAGE_KEY = "manam_ai_companion_history_v1";
const MEMES_OFF_KEY = "manam-memes-off";
const SEEN_MEMES_KEY = "manam-seen-memes";
const MAX_SEEN_MEMES = 100;

const WELCOME_MESSAGE = {
  id: "welcome",
  role: "assistant",
  content: "Hey macha! I'm Manam. How's your day going?",
  crisis: false,
  meme: null,
};

function loadInitialMessages() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [WELCOME_MESSAGE];
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore corrupt localStorage data
  }
  return [WELCOME_MESSAGE];
}

function loadMemesEnabled() {
  try {
    return localStorage.getItem(MEMES_OFF_KEY) !== "true";
  } catch {
    return true;
  }
}

function loadSeenMemeIds() {
  try {
    const saved = localStorage.getItem(SEEN_MEMES_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed.slice(-MAX_SEEN_MEMES) : [];
  } catch {
    return [];
  }
}

export function useChat() {
  const [messages, setMessages] = useState(loadInitialMessages);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [memesEnabled, setMemesEnabled] = useState(loadMemesEnabled);
  const [seenMemeIds, setSeenMemeIds] = useState(loadSeenMemeIds);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    try {
      if (memesEnabled) {
        localStorage.removeItem(MEMES_OFF_KEY);
      } else {
        localStorage.setItem(MEMES_OFF_KEY, "true");
      }
    } catch {
      // Ignore storage errors
    }
  }, [memesEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(SEEN_MEMES_KEY, JSON.stringify(seenMemeIds.slice(-MAX_SEEN_MEMES)));
    } catch {
      // Ignore storage errors
    }
  }, [seenMemeIds]);

  const send = async (rawText, { wantMeme = false } = {}) => {
    const text = rawText.trim();
    if (!text || loading) return;

    setError("");
    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
      crisis: false,
      meme: null,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setLoading(true);

    // Count bot replies since the last meme (excluding the initial welcome message)
    const botReplies = messages.filter((m) => m.role === "assistant" && m.id !== "welcome");
    let repliesSinceLastMeme = null;
    let lastMemeMood = null;
    if (botReplies.length > 0) {
      let count = 0;
      for (let i = botReplies.length - 1; i >= 0; i--) {
        if (botReplies[i].meme) {
          lastMemeMood = botReplies[i].meme.mood || null;
          break;
        }
        count++;
      }
      repliesSinceLastMeme = count;
    }

    try {
      const payload = nextMessages.slice(-20).map(({ role, content }) => ({
        role,
        content,
      }));
      const data = await sendChatMessages(payload, {
        seenMemeIds: seenMemeIds.slice(-MAX_SEEN_MEMES),
        memesEnabled,
        wantMeme,
        repliesSinceLastMeme,
        lastMemeMood,
      });
      const meme = data.meme || null;
      if (meme?.id) {
        setSeenMemeIds((prev) =>
          prev.includes(meme.id) ? prev : [...prev, meme.id].slice(-MAX_SEEN_MEMES)
        );
      }
      const botMessage = {
        id: `bot-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        crisis: Boolean(data.crisis),
        meme,
        memeHidden: false,
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      setError(err.message || "Can't reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const requestMoreLikeThis = () => {
    send("Send me another relatable meme like that!", { wantMeme: true });
  };

  const toggleMemes = () => setMemesEnabled((prev) => !prev);

  const toggleMemeHidden = (messageId) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, memeHidden: !m.memeHidden } : m))
    );
  };

  const clear = () => {
    setMessages([WELCOME_MESSAGE]);
    setError("");
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return {
    messages,
    send,
    loading,
    error,
    clear,
    memesEnabled,
    toggleMemes,
    toggleMemeHidden,
    requestMoreLikeThis,
  };
}
