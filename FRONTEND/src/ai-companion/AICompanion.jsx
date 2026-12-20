import { useEffect, useRef } from "react";
import { AlertCircle, Smile, Trash2 } from "lucide-react";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import TypingIndicator from "./TypingIndicator";
import QuickPrompts from "./QuickPrompts";
import CrisisBanner from "./CrisisBanner";
import { useChat } from "./useChat";

export default function AICompanion() {
  const {
    messages,
    send,
    loading,
    error,
    clear,
    memesEnabled,
    toggleMemes,
    toggleMemeHidden,
    requestMoreLikeThis,
  } = useChat();
  const bottomRef = useRef(null);

  const hasUserMessage = messages.some((m) => m.role === "user");
  const hasCrisisMessage = messages.some((m) => m.crisis);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleClear = () => {
    if (window.confirm("Clear your conversation with Manam?")) {
      clear();
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">AI Companion</h1>
          <p className="mt-1 text-sm text-ink/75 sm:text-base">
            A friendly AI to talk to. Not a doctor or therapist.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleMemes}
            aria-pressed={memesEnabled}
            aria-label={memesEnabled ? "Turn memes off" : "Turn memes on"}
            className={`btn-soft ${memesEnabled ? "bg-sage" : "bg-cream"}`}
          >
            <Smile size={15} aria-hidden="true" />
            Memes: {memesEnabled ? "On" : "Off"}
          </button>
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear chat history"
            className="btn-soft"
          >
            <Trash2 size={15} aria-hidden="true" />
            Clear
          </button>
        </div>
      </header>

      <section
        aria-label="Chat window"
        className="flex h-[calc(100dvh-15rem)] min-h-[26rem] max-h-[44rem] flex-col rounded-3xl bg-white/45 p-4 shadow-soft sm:p-6 lg:h-[calc(100dvh-11rem)]"
      >
        <div
          aria-live="polite"
          aria-relevant="additions text"
          className="flex-1 space-y-4 overflow-y-auto pr-1"
        >
          {hasCrisisMessage && <CrisisBanner />}

          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              onMoreLikeThis={requestMoreLikeThis}
              onToggleMemeHidden={toggleMemeHidden}
              disabled={loading}
            />
          ))}

          {loading && <TypingIndicator />}

          {!hasUserMessage && !loading && (
            <div className="pt-2">
              <QuickPrompts onSelect={send} disabled={loading} />
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {error && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-2xl bg-taupe px-4 py-2.5 text-xs font-medium text-ink shadow-soft sm:text-sm"
          >
            <AlertCircle size={16} className="shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-4 border-t border-grey/50 pt-3">
          <ChatInput onSend={send} disabled={loading} />
        </div>
      </section>
    </div>
  );
}
