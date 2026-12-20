const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function sendChatMessages(messages, options = {}) {
  const {
    seenMemeIds = [],
    memesEnabled = true,
    wantMeme = false,
    repliesSinceLastMeme = null,
    lastMemeMood = null,
  } = options;

  let response;
  try {
    response = await fetch(`${API_BASE}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages,
        seenMemeIds,
        memesEnabled,
        wantMeme,
        repliesSinceLastMeme,
        lastMemeMood,
      }),
    });
  } catch {
    throw new Error("Can't reach the server. Is the backend running?");
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON error body
  }

  if (!response.ok) {
    throw new Error(
      data?.error || "Something went wrong while talking to Manam. Please try again."
    );
  }

  return data;
}
