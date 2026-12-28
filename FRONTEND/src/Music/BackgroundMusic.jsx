import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import zenTrack from "./zen_mode (2).mp3";

const KEY = "manam-bg-music";

function loadEnabled() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export default function BackgroundMusic() {
  const audioRef = useRef(null);
  const [enabled, setEnabled] = useState(loadEnabled);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, enabled ? "on" : "off");
    } catch {
      // Ignore storage errors
    }
  }, [enabled]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.25;
    audio.muted = muted;
  }, [muted]);

  // Attempt autoplay when enabled; if blocked, start on the first user interaction
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!enabled) {
      audio.pause();
      setPlaying(false);
      return;
    }

    let removed = false;
    const tryPlay = () => {
      audio
        .play()
        .then(() => {
          setPlaying(true);
          cleanup();
        })
        .catch(() => {
          // Autoplay blocked; wait for the next pointer/key gesture
        });
    };

    const onFirstGesture = () => tryPlay();
    const cleanup = () => {
      if (removed) return;
      removed = true;
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };

    tryPlay();
    window.addEventListener("pointerdown", onFirstGesture);
    window.addEventListener("keydown", onFirstGesture);

    return cleanup;
  }, [enabled]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
      setEnabled(false);
    } else {
      setEnabled(true);
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  };

  const toggleMute = () => setMuted((prev) => !prev);

  return (
    <div
      role="region"
      aria-label="Background music player"
      className="fixed bottom-20 right-4 z-40 flex items-center gap-1 rounded-full bg-ivory/95 p-1.5 shadow-soft backdrop-blur transition hover:shadow-lift lg:bottom-5 lg:right-5"
    >
      <audio ref={audioRef} src={zenTrack} loop preload="auto" />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? "Pause background music" : "Play background music"}
        title={playing ? "Pause music" : "Play music"}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
          playing ? "bg-sage text-ink" : "bg-cream text-ink"
        }`}
      >
        {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
        <span className="hidden sm:inline">{playing ? "Playing" : "Music"}</span>
      </button>
      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Unmute background music" : "Mute background music"}
        title={muted ? "Unmute" : "Mute"}
        className="grid size-7 place-items-center rounded-full text-ink/80 transition hover:bg-cream"
      >
        {muted ? <VolumeX size={14} aria-hidden="true" /> : <Volume2 size={14} aria-hidden="true" />}
      </button>
    </div>
  );
}
