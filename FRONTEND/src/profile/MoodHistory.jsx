import { dayKey } from "../Streak";

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function moodScore(moodText) {
  const text = (moodText || "").toLowerCase();
  if (text.includes("enjoyed")) return { height: 100, label: "Good", tone: "bg-sage" };
  if (text.includes("survived")) return { height: 62, label: "Okay", tone: "bg-blue" };
  if (text.includes("kaduppu") || text.includes("exhausted")) {
    return { height: 32, label: "Low", tone: "bg-taupe" };
  }
  return { height: 48, label: "Checked in", tone: "bg-cream" };
}

export default function MoodHistory() {
  const rewards = readJson("manam-rewards", []);
  const checkins = readJson("manam-checkins", []);

  const rewardList = Array.isArray(rewards) ? rewards : [];
  const checkinSet = new Set(Array.isArray(checkins) ? checkins : []);
  const rewardByDay = new Map(rewardList.map((r) => [r.day, r.mood]));

  const now = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
    const key = dayKey(d);
    const short = d.toLocaleDateString("en-IN", { weekday: "short" });
    const mood = rewardByDay.get(key);
    const checkedIn = checkinSet.has(key);

    if (mood) return { key, short, ...moodScore(mood), hasEntry: true };
    if (checkedIn) return { key, short, height: 45, label: "Check-in", tone: "bg-cream", hasEntry: true };
    return { key, short, height: 10, label: "No entry", tone: "bg-grey/60", hasEntry: false };
  });

  const hasAnyData = days.some((d) => d.hasEntry);

  return (
    <section className="card flex flex-col justify-between bg-white/55">
      <div>
        <h2 className="text-lg font-bold tracking-tight">Last 7 Days Mood</h2>
        <p className="mt-0.5 text-sm text-ink/75">
          Read from your check-ins and daily mood ratings.
        </p>

        {hasAnyData ? (
          <div
            role="img"
            aria-label="Bar chart of the last 7 days of moods and check-ins"
            className="mt-5 grid h-40 grid-cols-7 items-end gap-2"
          >
            {days.map((d) => (
              <div key={d.key} className="flex h-full flex-col items-center justify-end gap-1.5">
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    title={`${d.short}: ${d.label}`}
                    style={{ height: `${d.height}%` }}
                    className={`w-full max-w-8 rounded-t-xl transition-all duration-300 ${d.tone}`}
                  />
                </div>
                <span className="text-[11px] font-semibold text-ink/75">{d.short}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-2xl bg-ivory p-5 text-center text-sm text-ink/75">
            No mood entries in the last 7 days yet. Rate your mood on the{" "}
            <strong className="text-ink">Streak</strong> page or check in on{" "}
            <strong className="text-ink">Home</strong> to start tracking.
          </div>
        )}
      </div>

      {hasAnyData && (
        <div className="mt-4 flex flex-wrap gap-3 text-[11px] font-semibold text-ink/75">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-sage" aria-hidden="true" /> Good
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-blue" aria-hidden="true" /> Okay
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-taupe" aria-hidden="true" /> Low
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-cream" aria-hidden="true" /> Check-in
          </span>
        </div>
      )}
    </section>
  );
}
