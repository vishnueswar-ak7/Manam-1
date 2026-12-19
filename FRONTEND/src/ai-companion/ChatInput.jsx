import { useState } from "react";
import { Send } from "lucide-react";

const MAX_CHARS = 1000;

export default function ChatInput({ onSend, disabled }) {
  const [text, setText] = useState("");

  const submit = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submit();
  };

  const remaining = MAX_CHARS - text.length;

  return (
    <form onSubmit={handleSubmit} className="space-y-1.5">
      <div className="flex items-end gap-2 rounded-3xl bg-ivory p-2 shadow-soft">
        <textarea
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
          onKeyDown={handleKeyDown}
          maxLength={MAX_CHARS}
          disabled={disabled}
          placeholder="Tell me what's on your mind..."
          aria-label="Message Manam AI Companion"
          className="max-h-32 min-h-10 min-w-0 flex-1 resize-none bg-transparent px-3 py-2 text-sm text-ink placeholder:text-ink/55 focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={disabled || !text.trim()}
          aria-label="Send message"
          className="btn-primary shrink-0 px-4 py-2.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
        >
          <Send size={16} aria-hidden="true" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </div>
      <div className="flex items-center justify-between px-3 text-[11px] text-ink/60">
        <span>Press Enter to send, Shift+Enter for a new line</span>
        <span aria-live="polite">{remaining} left</span>
      </div>
    </form>
  );
}
