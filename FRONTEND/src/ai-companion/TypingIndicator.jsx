import { Bot } from "lucide-react";

export default function TypingIndicator() {
  return (
    <div className="flex items-end gap-2.5" role="status" aria-live="polite">
      <div
        aria-hidden="true"
        className="grid size-8 shrink-0 place-items-center rounded-full bg-cream text-ink shadow-soft"
      >
        <Bot size={16} />
      </div>
      <div className="inline-flex items-center gap-2 rounded-3xl rounded-bl-md bg-sage px-4 py-3 text-sm text-ink shadow-soft">
        <span className="font-medium">Manam is typing</span>
        <span className="inline-flex items-center gap-1" aria-hidden="true">
          <span className="size-1.5 animate-bounce rounded-full bg-ink/70 [animation-delay:-0.3s]" />
          <span className="size-1.5 animate-bounce rounded-full bg-ink/70 [animation-delay:-0.15s]" />
          <span className="size-1.5 animate-bounce rounded-full bg-ink/70" />
        </span>
      </div>
    </div>
  );
}
