import { useState } from "react";
import { Lock, Trash2 } from "lucide-react";

export default function PrivacyCard({ onClearNotes }) {
  const [status, setStatus] = useState("");

  const handleClearChat = () => {
    if (!window.confirm("Clear your AI Companion chat history? This cannot be undone.")) {
      return;
    }
    try {
      localStorage.removeItem("manam-chat");
      localStorage.removeItem("manam_ai_companion_history_v1");
      setStatus("AI chat history cleared.");
    } catch {
      setStatus("Could not access browser storage right now.");
    }
  };

  const handleClearNotes = () => {
    if (!window.confirm("Clear all of your sticky notes? This cannot be undone.")) {
      return;
    }
    try {
      localStorage.removeItem("manam-notes");
      if (typeof onClearNotes === "function") {
        onClearNotes();
      }
      setStatus("Sticky notes cleared.");
    } catch {
      setStatus("Could not access browser storage right now.");
    }
  };

  return (
    <section className="card bg-white/55">
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cream shadow-soft">
          <Lock size={18} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-bold tracking-tight">Privacy & Data</h2>
          <p className="mt-0.5 text-sm text-ink/75">
            Right now Manam stores your profile, notes, and streaks only on this device in your
            browser. You can clear them whenever you want.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button type="button" onClick={handleClearChat} className="btn-soft bg-ivory">
          <Trash2 size={15} aria-hidden="true" />
          Clear my AI chat history
        </button>
        <button type="button" onClick={handleClearNotes} className="btn-soft bg-ivory">
          <Trash2 size={15} aria-hidden="true" />
          Clear my notes
        </button>
      </div>

      {status && (
        <p aria-live="polite" className="mt-3 text-xs font-semibold text-ink/80">
          {status}
        </p>
      )}
    </section>
  );
}
