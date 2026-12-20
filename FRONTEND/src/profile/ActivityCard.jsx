import { Bookmark, MessageSquare, StickyNote } from "lucide-react";

function readArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function ActivityCard({ notes }) {
  const noteCount = Array.isArray(notes) ? notes.length : readArray("manam-notes").length;
  const posts = readArray("manam-community");
  const rewards = readArray("manam-rewards");

  const postCount = posts.filter((p) => !p?.hidden).length;
  const savedMemesCount = rewards.filter((r) => r?.saved).length;

  const items = [
    { label: "Sticky notes", value: noteCount, icon: StickyNote },
    { label: "Community posts", value: postCount, icon: MessageSquare },
    { label: "Saved memes", value: savedMemesCount, icon: Bookmark },
  ];

  return (
    <section className="card bg-cream">
      <div className="mb-4">
        <h2 className="text-lg font-bold tracking-tight">Your Activity</h2>
        <p className="mt-0.5 text-sm text-ink/75">
          A read-only snapshot from data saved in this browser.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {items.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-2xl bg-ivory p-4 shadow-soft"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-cream text-ink">
              <Icon size={18} aria-hidden="true" />
            </span>
            <div>
              <span className="block text-2xl font-bold leading-none tracking-tight">{value}</span>
              <span className="mt-1 block text-xs font-semibold text-ink/75">{label}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
