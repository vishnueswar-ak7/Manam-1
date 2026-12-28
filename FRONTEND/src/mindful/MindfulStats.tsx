import { CATEGORIES, WEEK_LABELS } from "./data";
import type { MindfulStatsSummary } from "./types";

interface MindfulStatsProps {
  stats: MindfulStatsSummary;
}

export default function MindfulStats({ stats }: MindfulStatsProps) {
  const maxMinutes = Math.max(10, ...stats.weeklyMinutes);
  const lastCat = stats.lastCompleted
    ? CATEGORIES.find((c) => c.id === stats.lastCompleted?.categoryId)?.name
    : null;

  return (
    <section className="card bg-cream/70" aria-label="Your practice statistics">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight">Your practice</h2>
          <p className="mt-0.5 text-sm text-ink/75">
            Quiet consistency. Only completed sessions are counted.
          </p>
        </div>
        {stats.lastCompleted && (
          <p className="rounded-full bg-ivory px-3.5 py-1.5 text-xs font-semibold text-ink/80">
            Last: {lastCat ?? "Session"} ·{" "}
            {Math.max(1, Math.round(stats.lastCompleted.actualSeconds / 60))}m
          </p>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-[1fr_1.4fr]">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-ivory p-4 text-center">
            <span className="block text-2xl font-bold tracking-tight text-ink">
              {stats.totalCompleted}
            </span>
            <span className="mt-1 block text-xs font-semibold text-ink/65">
              Sessions
            </span>
          </div>
          <div className="rounded-2xl bg-ivory p-4 text-center">
            <span className="block text-2xl font-bold tracking-tight text-ink">
              {stats.totalMinutes}
            </span>
            <span className="mt-1 block text-xs font-semibold text-ink/65">
              Minutes
            </span>
          </div>
          <div className="rounded-2xl bg-ivory p-4 text-center">
            <span className="block text-2xl font-bold tracking-tight text-ink">
              {stats.streak}
            </span>
            <span className="mt-1 block text-xs font-semibold text-ink/65">
              Day streak
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-ivory p-4">
          <div className="flex h-28 items-end justify-between gap-2">
            {WEEK_LABELS.map((label, idx) => {
              const mins = stats.weeklyMinutes[idx] ?? 0;
              const pct = mins > 0 ? Math.max(10, Math.round((mins / maxMinutes) * 100)) : 0;
              return (
                <div
                  key={label}
                  className="flex flex-1 flex-col items-center gap-1.5"
                >
                  <span className="text-[10px] font-semibold tabular-nums text-ink/60">
                    {mins > 0 ? `${mins}m` : ""}
                  </span>
                  <div className="flex h-16 w-full max-w-8 items-end rounded-full bg-cream/80">
                    <div
                      className="w-full rounded-full bg-ink transition-all duration-300"
                      style={{ height: `${pct}%` }}
                      aria-label={`${label}: ${mins} minutes`}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-ink/70">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
