import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { SOUND_TRACKS } from "./data";
import type { AudioPrefs, EndBehavior, SoundId } from "./types";

interface SoundPlayerProps {
  prefs: AudioPrefs;
  isPlaying: boolean;
  suggestedSound: SoundId;
  onTogglePlay: () => void;
  onSelectTrack: (track: SoundId) => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onEndBehaviorChange: (behavior: EndBehavior) => void;
}

const END_OPTIONS: Array<{ value: EndBehavior; label: string }> = [
  { value: "fade", label: "Fade out" },
  { value: "stop", label: "Stop" },
  { value: "keep", label: "Keep playing" },
];

export default function SoundPlayer({
  prefs,
  isPlaying,
  suggestedSound,
  onTogglePlay,
  onSelectTrack,
  onVolumeChange,
  onToggleMute,
  onEndBehaviorChange,
}: SoundPlayerProps) {
  return (
    <section className="card flex flex-col bg-white/60" aria-label="Ambient soundscape">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight">Ambient Sound</h2>
          <p className="mt-0.5 text-sm text-ink/75">
            Generated softly in your browser. Independent of the timer.
          </p>
        </div>
        <button
          type="button"
          onClick={onTogglePlay}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? "Pause ambient sound" : "Play ambient sound"}
          className="btn-primary shrink-0 px-4 py-2"
        >
          {isPlaying ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
          {isPlaying ? "Pause" : "Play"}
        </button>
      </div>

      <ul className="grid gap-2 sm:grid-cols-2">
        {SOUND_TRACKS.map((track) => {
          const active = prefs.track === track.id;
          const suggested = suggestedSound === track.id;
          return (
            <li key={track.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onSelectTrack(track.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-left transition ${
                  active
                    ? "bg-ink text-ivory shadow-soft"
                    : "bg-ivory text-ink hover:bg-cream"
                }`}
              >
                <div className="min-w-0">
                  <span className="block truncate text-sm font-semibold">
                    {track.name}
                  </span>
                  <span
                    className={`block truncate text-[11px] ${
                      active ? "text-ivory/75" : "text-ink/60"
                    }`}
                  >
                    {track.subtitle}
                  </span>
                </div>
                {suggested && (
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-ivory/20 text-ivory"
                        : "bg-sage text-ink"
                    }`}
                  >
                    Suggested
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex items-center gap-3 rounded-2xl bg-ivory px-4 py-3">
        <button
          type="button"
          onClick={onToggleMute}
          aria-pressed={prefs.muted}
          aria-label={prefs.muted ? "Unmute sound" : "Mute sound"}
          className="rounded-full p-1.5 text-ink hover:bg-cream"
        >
          {prefs.muted ? <VolumeX size={18} aria-hidden /> : <Volume2 size={18} aria-hidden />}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={prefs.muted ? 0 : prefs.volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          aria-label="Ambient sound volume"
          className="h-1.5 flex-1 cursor-pointer accent-ink"
        />
        <span className="w-9 text-right text-xs font-semibold tabular-nums text-ink/75">
          {prefs.muted ? "0%" : `${Math.round(prefs.volume * 100)}%`}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink/70">When the session ends</span>
        <div role="group" aria-label="Sound behavior when session ends" className="flex gap-1.5">
          {END_OPTIONS.map((opt) => {
            const active = prefs.endBehavior === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onEndBehaviorChange(opt.value)}
                className={`rounded-full px-3 py-1 font-semibold transition ${
                  active
                    ? "bg-ink text-ivory"
                    : "bg-ivory text-ink/80 hover:bg-cream"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
