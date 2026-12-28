import { useCallback, useEffect, useRef, useState } from "react";
import { AmbientAudioEngine } from "./audioEngine";
import type { AudioPrefs, EndBehavior, SoundId } from "./types";

const PREFS_KEY = "manam-mindful-audio-prefs";

const DEFAULT_PREFS: AudioPrefs = {
  track: "rain",
  volume: 0.6,
  muted: false,
  endBehavior: "fade",
};

function loadPrefs(): AudioPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<AudioPrefs>;
    return {
      track: parsed.track ?? DEFAULT_PREFS.track,
      volume: typeof parsed.volume === "number" ? parsed.volume : DEFAULT_PREFS.volume,
      muted: typeof parsed.muted === "boolean" ? parsed.muted : DEFAULT_PREFS.muted,
      endBehavior: parsed.endBehavior ?? DEFAULT_PREFS.endBehavior,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function useAmbientAudio() {
  const [prefs, setPrefs] = useState<AudioPrefs>(loadPrefs);
  const [isPlaying, setIsPlaying] = useState(false);
  const engineRef = useRef<AmbientAudioEngine | null>(null);

  // Create and dispose engine cleanly (StrictMode safe)
  useEffect(() => {
    const engine = new AmbientAudioEngine();
    engine.setVolume(prefs.volume);
    engine.setMuted(prefs.muted);
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage errors
    }
  }, [prefs]);

  const togglePlay = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    setIsPlaying((playing) => {
      if (playing) {
        engine.stop(400);
        return false;
      }
      engine.setVolume(prefs.volume);
      engine.setMuted(prefs.muted);
      engine.play(prefs.track);
      return true;
    });
  }, [prefs.muted, prefs.track, prefs.volume]);

  const selectTrack = useCallback(
    (track: SoundId) => {
      setPrefs((p) => ({ ...p, track }));
      if (isPlaying && engineRef.current) {
        engineRef.current.play(track);
      }
    },
    [isPlaying]
  );

  const setVolume = useCallback((volume: number) => {
    const clamped = Math.max(0, Math.min(1, volume));
    setPrefs((p) => ({ ...p, volume: clamped }));
    engineRef.current?.setVolume(clamped);
  }, []);

  const toggleMute = useCallback(() => {
    setPrefs((p) => {
      const muted = !p.muted;
      engineRef.current?.setMuted(muted);
      return { ...p, muted };
    });
  }, []);

  const setEndBehavior = useCallback((endBehavior: EndBehavior) => {
    setPrefs((p) => ({ ...p, endBehavior }));
  }, []);

  const handleSessionEnd = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.playCompletionChime();
    if (isPlaying) {
      if (prefs.endBehavior === "fade") {
        engine.stop(2200);
        setIsPlaying(false);
      } else if (prefs.endBehavior === "stop") {
        engine.stop(150);
        setIsPlaying(false);
      }
    }
  }, [isPlaying, prefs.endBehavior]);

  return {
    prefs,
    isPlaying,
    togglePlay,
    selectTrack,
    setVolume,
    toggleMute,
    setEndBehavior,
    handleSessionEnd,
  };
}
