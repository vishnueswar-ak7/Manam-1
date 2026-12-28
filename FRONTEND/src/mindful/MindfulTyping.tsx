import { useEffect, useMemo, useRef, useState } from "react";
import { Keyboard, RotateCcw, Shuffle } from "lucide-react";

const PROMPTS = [
  "Take one slow breath in, hold it gently, and let it go. You do not have to solve everything this minute. One calm step is enough for today.",
  "Your worth is not measured by a single exam or grade. Rest when you are tired, drink some water, and give yourself the kindness you give a friend.",
  "Quiet the noise for a moment. Feel your shoulders drop, unclench your jaw, and let your thoughts pass like clouds across a calm sky.",
  "Progress can be small and steady. Even ten quiet minutes of focus is a win. You are doing better than you think, one page at a time.",
  "Slow down your hands and slow down your mind. There is no rush right here. Just one word, one breath, and one gentle moment at a time.",
];

export default function MindfulTyping() {
  const [promptIndex, setPromptIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [endedAt, setEndedAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);

  const text = PROMPTS[promptIndex];
  const isComplete = typed.length >= text.length;

  useEffect(() => {
    if (!startedAt || endedAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [startedAt, endedAt]);

  const stats = useMemo(() => {
    const end = endedAt ?? now;
    const seconds = startedAt ? Math.max(0.5, (end - startedAt) / 1000) : 0;
    let correct = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === text[i]) correct++;
    }
    const accuracy = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 100;
    const words = correct / 5;
    const wpm = seconds > 0 ? Math.round(words / (seconds / 60)) : 0;
    return {
      seconds: Math.floor(seconds),
      accuracy,
      wpm,
      progress: Math.min(100, Math.round((typed.length / text.length) * 100)),
    };
  }, [typed, text, startedAt, endedAt, now]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isComplete) return;
    const next = e.target.value.slice(0, text.length);
    if (!startedAt && next.length > 0) {
      const ts = Date.now();
      setStartedAt(ts);
      setNow(ts);
    }
    setTyped(next);
    if (next.length >= text.length) {
      setEndedAt(Date.now());
    }
  };

  const restart = () => {
    setTyped("");
    setStartedAt(null);
    setEndedAt(null);
    inputRef.current?.focus();
  };

  const nextPrompt = () => {
    setPromptIndex((prev) => (prev + 1) % PROMPTS.length);
    setTyped("");
    setStartedAt(null);
    setEndedAt(null);
    inputRef.current?.focus();
  };

  return (
    <section
      className="card bg-white/55"
      aria-label="Mindful typing reset"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cream text-ink shadow-soft">
            <Keyboard size={18} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold tracking-tight">Mindful Typing</h2>
            <p className="mt-0.5 text-sm text-ink/75">
              Type the calming passage slowly to ground your thoughts and reset your focus.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={nextPrompt} className="btn-soft bg-ivory text-xs">
            <Shuffle size={14} aria-hidden="true" /> New passage
          </button>
          <button type="button" onClick={restart} className="btn-soft bg-ivory text-xs">
            <RotateCcw size={14} aria-hidden="true" /> Restart
          </button>
        </div>
      </div>

      <div
        onClick={() => inputRef.current?.focus()}
        className="cursor-text rounded-2xl bg-ivory p-5 text-base leading-relaxed shadow-soft sm:text-lg"
      >
        <p className="select-none font-medium tracking-wide" aria-hidden="true">
          {text.split("").map((char, i) => {
            let cls = "text-ink/35";
            if (i < typed.length) {
              cls =
                typed[i] === char
                  ? "text-ink"
                  : "rounded bg-taupe text-ink underline decoration-ink/60";
            } else if (i === typed.length && !isComplete) {
              cls = "border-b-2 border-ink text-ink/70";
            }
            return (
              <span key={i} className={cls}>
                {char}
              </span>
            );
          })}
        </p>

        <input
          ref={inputRef}
          type="text"
          value={typed}
          onChange={handleChange}
          aria-label="Type the calming passage shown above"
          placeholder={startedAt ? "" : "Click here and start typing gently..."}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="mt-4 w-full rounded-xl bg-white/70 px-4 py-2.5 text-sm text-ink placeholder:text-ink/45 focus:outline-none focus-visible:outline-2 focus-visible:outline-ink"
        />
      </div>

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-grey/60">
        <div
          className="h-full rounded-full bg-ink transition-all duration-200"
          style={{ width: `${stats.progress}%` }}
        />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
        {[
          { label: "WPM", value: stats.wpm },
          { label: "Accuracy", value: `${stats.accuracy}%` },
          { label: "Time", value: `${stats.seconds}s` },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl bg-cream p-3 shadow-soft">
            <span className="block text-xl font-bold tracking-tight sm:text-2xl">
              {item.value}
            </span>
            <span className="block text-[11px] font-semibold text-ink/70">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {isComplete && (
        <p
          aria-live="polite"
          className="mt-4 rounded-2xl bg-sage px-4 py-3 text-center text-sm font-semibold text-ink shadow-soft"
        >
          Nice and steady. You finished at {stats.wpm} WPM with {stats.accuracy}% accuracy.
        </p>
      )}
    </section>
  );
}
