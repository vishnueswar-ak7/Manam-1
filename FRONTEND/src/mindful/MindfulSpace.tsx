import { useCallback, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { CATEGORIES } from "./data";
import type { Category, SessionRepository } from "./types";
import { useSessionStore } from "./sessionStore";
import { useMeditationTimer } from "./useMeditationTimer";
import { useAmbientAudio } from "./useAmbientAudio";
import TimerRing from "./TimerRing";
import DurationPicker from "./DurationPicker";
import CategoryPicker from "./CategoryPicker";
import SoundPlayer from "./SoundPlayer";
import MindfulTyping from "./MindfulTyping";
import MindfulStats from "./MindfulStats";
import "./mindful.css";

interface MindfulSpaceProps {
  repo?: SessionRepository;
}

export default function MindfulSpace({ repo }: MindfulSpaceProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category>(CATEGORIES[0]);
  const [notice, setNotice] = useState<string | null>(null);
  const { stats, recordSession } = useSessionStore(repo);
  const audio = useAmbientAudio();

  const categoryRef = useRef(selectedCategory);
  categoryRef.current = selectedCategory;

  const handleTimerComplete = useCallback(
    ({ startedAt, endedAt, plannedSeconds }: { startedAt: number; endedAt: number; plannedSeconds: number }) => {
      audio.handleSessionEnd();
      setNotice("Well done. Take a moment before stepping back into your day.");
      recordSession({
        id: `${endedAt}-${Math.random().toString(36).slice(2, 8)}`,
        categoryId: categoryRef.current.id,
        startedAt,
        endedAt,
        plannedSeconds,
        actualSeconds: plannedSeconds,
        completed: true,
      });
    },
    [audio, recordSession]
  );

  const timer = useMeditationTimer({
    initialMinutes: selectedCategory.suggestedMinutes,
    onComplete: handleTimerComplete,
  });

  const handleSelectCategory = (cat: Category) => {
    setSelectedCategory(cat);
    if (!timer.isLocked) {
      timer.setDurationMinutes(cat.suggestedMinutes);
    }
    setNotice(null);
  };

  const handleStart = () => {
    setNotice(null);
    timer.start();
  };

  const handleReset = () => {
    const info = timer.reset();
    if (info.wasActive && info.startedAt) {
      recordSession({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        categoryId: selectedCategory.id,
        startedAt: info.startedAt,
        endedAt: Date.now(),
        plannedSeconds: info.plannedSeconds,
        actualSeconds: info.actualSeconds,
        completed: false,
      });
      setNotice("Session ended early — not counted in your stats.");
    } else {
      setNotice(null);
    }
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Mindful Space
        </h1>
        <p className="mt-1 text-sm text-ink/75 sm:text-base">
          A quiet corner to pause, breathe, and reset at your own pace.
        </p>
      </header>

      <CategoryPicker
        categories={CATEGORIES}
        selectedId={selectedCategory.id}
        onSelect={handleSelectCategory}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <section
          className={`card flex flex-col items-center justify-between gap-5 ${selectedCategory.cardBg}`}
          aria-label="Meditation timer"
        >
          <div className="text-center">
            <h2 className="text-lg font-bold tracking-tight">
              {selectedCategory.name}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-ink/75">
              {selectedCategory.guidance}
            </p>
          </div>

          <TimerRing
            remainingSeconds={timer.remainingSeconds}
            progress={timer.progress}
            status={timer.status}
            accentColor={selectedCategory.accentColor}
          />

          <DurationPicker
            value={timer.durationMinutes}
            disabled={timer.isLocked}
            onChange={(mins) => {
              setNotice(null);
              timer.setDurationMinutes(mins);
            }}
          />

          <div className="flex flex-wrap items-center justify-center gap-3">
            {timer.status === "idle" || timer.status === "completed" ? (
              <button
                type="button"
                className="btn-primary"
                onClick={handleStart}
              >
                <Play size={16} aria-hidden />
                {timer.status === "completed" ? "Start again" : "Start"}
              </button>
            ) : timer.status === "running" ? (
              <button
                type="button"
                className="btn-primary"
                onClick={timer.pause}
              >
                <Pause size={16} aria-hidden /> Pause
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary"
                onClick={timer.resume}
              >
                <Play size={16} aria-hidden /> Resume
              </button>
            )}

            <button
              type="button"
              className="btn-soft"
              onClick={handleReset}
              disabled={timer.status === "idle"}
            >
              <RotateCcw size={15} aria-hidden /> Reset
            </button>
          </div>

          {notice && (
            <p
              aria-live="polite"
              className="rounded-2xl bg-ivory/85 px-4 py-2 text-center text-sm font-medium text-ink/85"
            >
              {notice}
            </p>
          )}
        </section>

        <SoundPlayer
          prefs={audio.prefs}
          isPlaying={audio.isPlaying}
          suggestedSound={selectedCategory.suggestedSound}
          onTogglePlay={audio.togglePlay}
          onSelectTrack={audio.selectTrack}
          onVolumeChange={audio.setVolume}
          onToggleMute={audio.toggleMute}
          onEndBehaviorChange={audio.setEndBehavior}
        />
      </div>

      <MindfulTyping />

      <MindfulStats stats={stats} />
    </div>
  );
}
