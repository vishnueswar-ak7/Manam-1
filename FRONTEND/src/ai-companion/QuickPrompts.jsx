const PROMPTS = [
  "I'm stressed about exams",
  "I feel lonely today",
  "I can't sleep",
  "Cheer me up!",
];

export default function QuickPrompts({ onSelect, disabled }) {
  return (
    <div className="flex flex-wrap gap-2" aria-label="Quick conversation starters">
      {PROMPTS.map((prompt) => (
        <button
          key={prompt}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(prompt)}
          className="rounded-full bg-cream px-4 py-2 text-xs font-semibold text-ink shadow-soft transition duration-200 hover:-translate-y-0.5 hover:bg-taupe hover:shadow-lift disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}
