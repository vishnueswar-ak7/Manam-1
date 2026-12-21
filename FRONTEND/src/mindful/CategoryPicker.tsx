import {
  Brain,
  CloudSun,
  Feather,
  Moon,
  Sparkles,
} from "lucide-react";
import type { Category, CategoryId } from "./types";

const CATEGORY_ICONS: Record<CategoryId, typeof Brain> = {
  stress: CloudSun,
  sleep: Moon,
  focus: Brain,
  anxiety: Feather,
  relaxation: Sparkles,
};

interface CategoryPickerProps {
  categories: Category[];
  selectedId: CategoryId;
  onSelect: (category: Category) => void;
}

export default function CategoryPicker({
  categories,
  selectedId,
  onSelect,
}: CategoryPickerProps) {
  return (
    <section aria-label="Meditation categories">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {categories.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.id];
          const active = cat.id === selectedId;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(cat)}
              className={`flex flex-col rounded-3xl p-4 text-left shadow-soft transition duration-200 hover:-translate-y-0.5 hover:shadow-lift ${
                cat.cardBg
              } ${active ? "ring-2 ring-ink" : ""}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="grid size-9 place-items-center rounded-2xl bg-ivory/80 text-ink">
                  <Icon size={18} aria-hidden />
                </span>
                <span className="rounded-full bg-ivory/80 px-2.5 py-0.5 text-[11px] font-bold text-ink/80">
                  {cat.suggestedMinutes}m
                </span>
              </div>
              <h2 className="mt-3 text-sm font-bold tracking-tight text-ink">
                {cat.name}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-ink/75">
                {cat.description}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
