import { useEffect, useState } from "react";
import { sendChatMessages } from "./api";

const STORAGE_KEY = "manam_ai_companion_history_v1";

const WELCOME_MESSAGE = {
  id: "welcome",
  role: "assistant",
  content: "Hey macha! I'm Manam. How's your day going?",
  crisis: false,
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

export function useChat() {
  const [messages, setMessages] = useState(loadInitialMessages);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  const send = async (rawText) => {
    const text = rawText.trim();
    if (!text || loading) return;

    setError("");
    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
      crisis: false,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setLoading(true);

    try {
      const payload = nextMessages.slice(-20).map(({ role, content }) => ({
        role,
        content,
      }));
      const data = await sendChatMessages(payload);
      const botMessage = {
        id: `bot-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        crisis: Boolean(data.crisis),
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      setError(err.message || "Can't reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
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

  return { messages, send, loading, error, clear };
}
