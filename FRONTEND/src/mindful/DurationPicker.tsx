import { useState } from "react";
import { DURATION_PRESETS, MAX_MINUTES, MIN_MINUTES } from "./data";

interface DurationPickerProps {
  value: number;
  disabled: boolean;
  onChange: (minutes: number) => void;
}

export default function DurationPicker({
  value,
  disabled,
  onChange,
}: DurationPickerProps) {
  const [custom, setCustom] = useState("");

  const applyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(custom, 10);
    if (!Number.isNaN(parsed) && parsed >= MIN_MINUTES && parsed <= MAX_MINUTES) {
      onChange(parsed);
      setCustom("");
    }
  };

  return (
    <div className="space-y-3">
      <div
        role="group"
        aria-label="Session duration presets"
        className="flex flex-wrap justify-center gap-2"
      >
        {DURATION_PRESETS.map((mins) => {
          const active = value === mins;
          return (
            <button
              key={mins}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              onClick={() => onChange(mins)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                active
                  ? "bg-ink text-ivory shadow-soft"
                  : "bg-ivory text-ink/80 hover:bg-cream"
              }`}
            >
              {mins}m
            </button>
          );
        })}
      </div>

      <form
        onSubmit={applyCustom}
        className="flex items-center justify-center gap-2 text-xs"
      >
        <label htmlFor="mindful-custom-mins" className="font-semibold text-ink/70">
          Custom:
        </label>
        <input
          id="mindful-custom-mins"
          type="number"
          min={MIN_MINUTES}
          max={MAX_MINUTES}
          value={custom}
          disabled={disabled}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="1–180"
          className="w-20 rounded-full bg-ivory px-3 py-1 text-center text-sm font-medium text-ink placeholder:text-ink/45 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={disabled || !custom.trim()}
          className="btn-soft py-1 text-xs disabled:opacity-40"
        >
          Set
        </button>
      </form>
    </div>
  );
}
