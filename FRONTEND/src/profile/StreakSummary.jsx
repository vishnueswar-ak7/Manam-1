import { Flame } from "lucide-react";

const LEVELS = [
  { from: 0, name: "New Machan" },
  { from: 3, name: "Regular Machan" },
  { from: 7, name: "Kadhaipoma Buddy" },
  { from: 14, name: "2 AM Secret Keeper" },
  { from: 30, name: "Ultimate Meme Master" },
];

export default function StreakSummary({ streak }) {
  const current = streak?.current ?? 0;
  const longest = streak?.longest ?? 0;
  const total = streak?.total ?? 0;
  const level = [...LEVELS].reverse().find((l) => current >= l.from) || LEVELS[0];

  const stats = [
    { label: "Current streak", value: `${current}d` },
    { label: "Longest streak", value: `${longest}d` },
    { label: "Total check-ins", value: total },
  ];

  return (
    <section className="card flex flex-col justify-between bg-taupe">
      <div>
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight">Streak Summary</h2>
          <span className="grid size-10 place-items-center rounded-full bg-ivory shadow-soft">
            <Flame size={20} className="text-ink" aria-hidden="true" />
          </span>
        </div>

        <p className="mb-4 inline-block rounded-full bg-ivory px-3.5 py-1.5 text-xs font-bold shadow-soft">
          Level: {level.name}
        </p>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-ivory p-3 shadow-soft">
              <span className="block text-xl font-bold tracking-tight sm:text-2xl">{s.value}</span>
              <span className="mt-0.5 block text-[11px] font-semibold text-ink/75">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-4 text-xs text-ink/80">
        {current > 0
          ? "Showing up daily builds momentum. Keep it going!"
          : "Check in on the Home or Streak page to start your streak."}
      </p>
    </section>
  );
}
