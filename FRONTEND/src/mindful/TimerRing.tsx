import type { TimerStatus } from "./types";

interface TimerRingProps {
  remainingSeconds: number;
  progress: number; // 1 = full, 0 = empty
  status: TimerStatus;
  accentColor: string;
}

function formatMMSS(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function TimerRing({
  remainingSeconds,
  progress,
  status,
  accentColor,
}: TimerRingProps) {
  const size = 220;
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="relative mx-auto flex size-56 items-center justify-center">
      {status === "running" && (
        <div
          aria-hidden
          className="mindful-breathe-glow pointer-events-none absolute inset-2 rounded-full"
          style={{
            background: `radial-gradient(circle, ${accentColor}33 0%, transparent 70%)`,
          }}
        />
      )}
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-grey/50"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={accentColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: status === "running" ? "stroke-dashoffset 0.25s linear" : "stroke-dashoffset 0.3s ease" }}
        />
      </svg>
      <div
        role="timer"
        aria-live="off"
        aria-label={`Remaining time ${formatMMSS(remainingSeconds)}`}
        className="absolute inset-0 flex flex-col items-center justify-center text-center"
      >
        <span className="text-5xl font-bold tracking-tight tabular-nums text-ink">
          {formatMMSS(remainingSeconds)}
        </span>
        <span className="mt-1.5 text-xs font-semibold uppercase tracking-wider text-ink/60">
          {status === "running"
            ? "Breathe"
            : status === "paused"
              ? "Paused"
              : status === "completed"
                ? "Complete"
                : "Ready"}
        </span>
      </div>
    </div>
  );
}
