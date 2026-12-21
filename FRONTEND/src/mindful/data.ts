import type { Category, SoundTrack } from "./types";

export const DURATION_PRESETS = [5, 10, 15, 20, 30] as const;

export const MIN_MINUTES = 1;
export const MAX_MINUTES = 180;

export const CATEGORIES: Category[] = [
  {
    id: "stress",
    name: "Stress Relief",
    description: "Unclench your jaw, drop your shoulders, and reset your pace.",
    suggestedMinutes: 10,
    suggestedSound: "rain",
    cardBg: "bg-sage",
    accentColor: "#6d8f8b",
    guidance: "Inhale for 4, exhale softly for 6. Let each breath carry a little tension away.",
  },
  {
    id: "sleep",
    name: "Sleep Meditation",
    description: "Slow down racing thoughts and drift into restful stillness.",
    suggestedMinutes: 30,
    suggestedSound: "ocean",
    cardBg: "bg-blue",
    accentColor: "#6d8296",
    guidance: "Soften your gaze and notice the weight of your body supported beneath you.",
  },
  {
    id: "focus",
    name: "Focus Meditation",
    description: "Clear mental clutter and return to a single quiet anchor.",
    suggestedMinutes: 20,
    suggestedSound: "white",
    cardBg: "bg-cream",
    accentColor: "#9d8d72",
    guidance: "Rest your attention on the breath entering and leaving. When it wanders, gently begin again.",
  },
  {
    id: "anxiety",
    name: "Anxiety Relief",
    description: "Ground yourself in the present moment, one steady breath at a time.",
    suggestedMinutes: 15,
    suggestedSound: "bowls",
    cardBg: "bg-taupe",
    accentColor: "#8f7d76",
    guidance: "Feel your feet on the floor. You are safe right here; take only this breath.",
  },
  {
    id: "relaxation",
    name: "General Relaxation",
    description: "A gentle pause in the middle of your day with no goal to chase.",
    suggestedMinutes: 10,
    suggestedSound: "forest",
    cardBg: "bg-white/65",
    accentColor: "#5c6466",
    guidance: "There is nothing to fix right now. Simply sit, breathe, and let the minutes pass.",
  },
];

export const SOUND_TRACKS: SoundTrack[] = [
  { id: "rain", name: "Rain Sounds", subtitle: "Gentle filtered rainfall" },
  { id: "ocean", name: "Ocean Waves", subtitle: "Slow rolling tide" },
  { id: "forest", name: "Forest Ambience", subtitle: "Soft breeze through leaves" },
  { id: "piano", name: "Soft Piano", subtitle: "Sparse ambient chords" },
  { id: "bowls", name: "Tibetan Singing Bowls", subtitle: "Warm harmonic drones" },
  { id: "white", name: "White Noise", subtitle: "Steady masking static" },
];

export const WEEK_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
