export type CategoryId =
  | "stress"
  | "sleep"
  | "focus"
  | "anxiety"
  | "relaxation";

export type SoundId =
  | "rain"
  | "ocean"
  | "forest"
  | "piano"
  | "bowls"
  | "white";

export type EndBehavior = "fade" | "stop" | "keep";

export type TimerStatus = "idle" | "running" | "paused" | "completed";

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  suggestedMinutes: number;
  suggestedSound: SoundId;
  cardBg: string;
  accentColor: string;
  guidance: string;
}

export interface SoundTrack {
  id: SoundId;
  name: string;
  subtitle: string;
}

export interface AudioPrefs {
  track: SoundId;
  volume: number; // 0..1
  muted: boolean;
  endBehavior: EndBehavior;
}

export interface Session {
  id: string;
  categoryId: CategoryId;
  startedAt: number; // epoch ms
  endedAt: number; // epoch ms
  plannedSeconds: number;
  actualSeconds: number;
  completed: boolean;
}

export interface SessionRepository {
  list(): Promise<Session[]>;
  add(session: Session): Promise<void>;
}

export interface MindfulStatsSummary {
  totalCompleted: number;
  totalMinutes: number;
  streak: number;
  weeklyMinutes: number[]; // Mon (0) .. Sun (6)
  lastCompleted: Session | null;
}
