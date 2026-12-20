import { useState } from "react";
import { Eye, EyeOff, Sparkles } from "lucide-react";

export default function MemeBubble({
  meme,
  hidden = false,
  onToggleHidden,
  onMoreLikeThis,
  disabled,
}) {
  const [failed, setFailed] = useState(false);

  if (!meme || !meme.imageUrl || failed) return null;

  if (hidden) {
    return (
      <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-cream px-3.5 py-1.5 text-xs font-semibold text-ink shadow-soft transition-all duration-200">
        <EyeOff size={13} aria-hidden="true" className="text-ink/70" />
        <span>Meme hidden</span>
        <button
          type="button"
          onClick={onToggleHidden}
          aria-label="Show meme"
          title="Show meme"
          className="inline-flex items-center gap-1 rounded-full bg-ivory px-2.5 py-1 text-[11px] font-bold text-ink transition hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-ink"
        >
          <Eye size={12} aria-hidden="true" />
          Show meme
        </button>
      </div>
    );
  }

  return (
    <figure className="relative mt-2 w-full max-w-[18rem] overflow-hidden rounded-2xl bg-white shadow-soft transition-all duration-300 hover:shadow-lift">
      <button
        type="button"
        onClick={onToggleHidden}
        aria-label="Hide meme"
        title="Hide meme"
        className="absolute right-2 top-2 z-10 grid size-8 place-items-center rounded-full bg-ivory/90 text-ink shadow-soft backdrop-blur transition hover:bg-ivory focus-visible:outline-2 focus-visible:outline-ink"
      >
        <EyeOff size={14} aria-hidden="true" />
      </button>

      <img
        src={meme.imageUrl}
        alt={meme.caption || "Relatable meme from Manam"}
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full object-cover transition-opacity duration-300"
      />
      <figcaption className="space-y-2 p-3">
        {meme.caption && (
          <p className="text-xs leading-relaxed font-medium text-ink">{meme.caption}</p>
        )}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            disabled={disabled}
            onClick={onMoreLikeThis}
            className="btn-soft bg-cream px-3 py-1 text-[11px] disabled:opacity-50"
          >
            <Sparkles size={12} aria-hidden="true" />
            More like this
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
