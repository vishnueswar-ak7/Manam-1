import { useCallback, useEffect, useRef, useState } from "react";
import type { TimerStatus } from "./types";

export interface UseMeditationTimerOptions {
  initialMinutes: number;
  onComplete?: (info: { startedAt: number; endedAt: number; plannedSeconds: number }) => void;
}

/**
 * Background-tab accurate meditation timer.
 * Computes remaining = endAt - Date.now(); never counts ticks.
 * Knows nothing about audio.
 */
export function useMeditationTimer({
  initialMinutes,
  onComplete,
}: UseMeditationTimerOptions) {
  const [durationMinutes, setDurationMinutesState] = useState(initialMinutes);
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [remainingMs, setRemainingMs] = useState(initialMinutes * 60_000);

  const endAtRef = useRef<number | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const plannedSecondsRef = useRef<number>(initialMinutes * 60);
  const statusRef = useRef<TimerStatus>("idle");
  const completedOnceRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const setStatusSync = useCallback((next: TimerStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const syncRemaining = useCallback(() => {
    if (statusRef.current !== "running" || endAtRef.current === null) return;
    const left = Math.max(0, endAtRef.current - Date.now());
    setRemainingMs(left);

    if (left <= 0 && !completedOnceRef.current) {
      completedOnceRef.current = true;
      const endedAt = Date.now();
      const startedAt = startedAtRef.current ?? endedAt - plannedSecondsRef.current * 1000;
      const plannedSeconds = plannedSecondsRef.current;
      endAtRef.current = null;
      setStatusSync("completed");
      onCompleteRef.current?.({ startedAt, endedAt, plannedSeconds });
    }
  }, [setStatusSync]);

  // Keep polling lightly while running, and re-sync immediately on visibility/focus changes
  useEffect(() => {
    if (status !== "running") return;
    syncRemaining();
    const id = window.setInterval(syncRemaining, 250);
    const onVis = () => {
      if (document.visibilityState === "visible") syncRemaining();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", syncRemaining);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", syncRemaining);
    };
  }, [status, syncRemaining]);

  const setDurationMinutes = useCallback(
    (mins: number) => {
      if (statusRef.current === "running" || statusRef.current === "paused") return;
      const clamped = Math.max(1, Math.min(180, Math.round(mins)));
      setDurationMinutesState(clamped);
      plannedSecondsRef.current = clamped * 60;
      setRemainingMs(clamped * 60_000);
      if (statusRef.current === "completed") {
        setStatusSync("idle");
        completedOnceRef.current = false;
      }
    },
    [setStatusSync]
  );

  const start = useCallback(() => {
    const totalMs = durationMinutes * 60_000;
    const now = Date.now();
    plannedSecondsRef.current = durationMinutes * 60;
    startedAtRef.current = now;
    endAtRef.current = now + totalMs;
    completedOnceRef.current = false;
    setRemainingMs(totalMs);
    setStatusSync("running");
  }, [durationMinutes, setStatusSync]);

  const pause = useCallback(() => {
    if (statusRef.current !== "running" || endAtRef.current === null) return;
    const left = Math.max(0, endAtRef.current - Date.now());
    endAtRef.current = null;
    setRemainingMs(left);
    setStatusSync("paused");
  }, [setStatusSync]);

  const resume = useCallback(() => {
    if (statusRef.current !== "paused") return;
    endAtRef.current = Date.now() + remainingMs;
    setStatusSync("running");
  }, [remainingMs, setStatusSync]);

  const reset = useCallback(() => {
    const startedAt = startedAtRef.current;
    const plannedSeconds = plannedSecondsRef.current;
    const elapsedSeconds = Math.max(
      0,
      Math.round((plannedSeconds * 1000 - remainingMs) / 1000)
    );
    const wasActive = statusRef.current === "running" || statusRef.current === "paused";
    endAtRef.current = null;
    startedAtRef.current = null;
    completedOnceRef.current = false;
    setRemainingMs(durationMinutes * 60_000);
    setStatusSync("idle");
    return { wasActive, startedAt, plannedSeconds, actualSeconds: elapsedSeconds };
  }, [durationMinutes, remainingMs, setStatusSync]);

  const totalMs = durationMinutes * 60_000;
  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const progress = totalMs > 0 ? Math.max(0, Math.min(1, remainingMs / totalMs)) : 0;
  const isLocked = status === "running" || status === "paused";

  return {
    durationMinutes,
    setDurationMinutes,
    status,
    remainingMs,
    remainingSeconds,
    progress,
    isLocked,
    start,
    pause,
    resume,
    reset,
  };
}
