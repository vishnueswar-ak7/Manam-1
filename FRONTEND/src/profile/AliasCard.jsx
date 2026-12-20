import { RefreshCw, ShieldCheck } from "lucide-react";

export default function AliasCard({ alias, onChangeAlias }) {
  const initials = (alias || "A")
    .split(" ")
    .map((w) => w[0])
    .join("");

  return (
    <section className="card bg-blue">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className="grid size-12 shrink-0 place-items-center rounded-full bg-ivory text-sm font-bold text-ink shadow-soft"
          >
            {initials}
          </div>
          <div className="min-w-0 space-y-1">
            <h2 className="text-lg font-bold tracking-tight">Community Alias</h2>
            <p className="text-xl font-bold tracking-tight text-ink">{alias}</p>
            <p className="flex items-center gap-1.5 text-xs text-ink/80 sm:text-sm">
              <ShieldCheck size={15} className="shrink-0" aria-hidden="true" />
              Your real name is never shown in Community.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onChangeAlias}
          className="btn-primary shrink-0"
          aria-label="Change anonymous community alias"
        >
          <RefreshCw size={15} aria-hidden="true" />
          Change alias
        </button>
      </div>
    </section>
  );
}
