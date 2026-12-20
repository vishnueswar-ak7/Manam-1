import { Bot } from "lucide-react";
import MemeBubble from "./MemeBubble";

export default function ChatMessage({ message, onMoreLikeThis, onToggleMemeHidden, disabled }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex items-end gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-full bg-cream text-ink shadow-soft"
        >
          <Bot size={16} />
        </div>
      )}
      <div className={`flex max-w-[85%] flex-col sm:max-w-[75%] ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`rounded-3xl px-4 py-3 text-sm leading-relaxed shadow-soft whitespace-pre-line break-words ${
            isUser
              ? "rounded-br-md bg-ink text-ivory"
              : "rounded-bl-md bg-sage text-ink"
          }`}
        >
          {message.content}
        </div>
        {!isUser && message.meme && (
          <MemeBubble
            meme={message.meme}
            hidden={Boolean(message.memeHidden)}
            onToggleHidden={() => onToggleMemeHidden?.(message.id)}
            onMoreLikeThis={onMoreLikeThis}
            disabled={disabled}
          />
        )}
      </div>
    </div>
  );
}
