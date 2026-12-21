import { useEffect, useMemo, useRef, useState } from "react";
import type { MindfulStatsSummary, Session, SessionRepository } from "./types";

const STORAGE_KEY = "manam-meditation-sessions";
const MAX_SESSIONS = 500;

export const localDayKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDays = (d: Date, n: number): Date =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export function createLocalStorageSessionRepo(
  key = STORAGE_KEY,
  cap = MAX_SESSIONS
): SessionRepository {
  return {
    async list(): Promise<Session[]> {
      try {
        const raw = localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    },
    async add(session: Session): Promise<void> {
      try {
        const existing = await this.list();
        const merged = mergeSessions(existing, [session]).slice(0, cap);
        localStorage.setItem(key, JSON.stringify(merged));
      } catch {
        // Ignore storage quota errors gracefully
      }
    },
  };
}

export const defaultSessionRepo = createLocalStorageSessionRepo();

/** Merge two session lists by unique id, newest first. */
export function mergeSessions(a: Session[], b: Session[]): Session[] {
  const byId = new Map<string, Session>();
  for (const s of a) byId.set(s.id, s);
  for (const s of b) byId.set(s.id, s);
  return Array.from(byId.values()).sort((x, y) => y.endedAt - x.endedAt);
}

export function computeStats(sessions: Session[]): MindfulStatsSummary {
  const completed = sessions.filter((s) => s.completed);
  const totalCompleted = completed.length;
  const totalMinutes = Math.round(
    completed.reduce((sum, s) => sum + s.actualSeconds, 0) / 60
  );

  // Streak rule matches Streak.jsx: if today has no session yet, streak stays alive from yesterday
  const doneDays = new Set(completed.map((s) => localDayKey(new Date(s.endedAt))));
  const today = new Date();
  let cursor = doneDays.has(localDayKey(today)) ? today : addDays(today, -1);
  let streak = 0;
  while (doneDays.has(localDayKey(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }

  // Weekly Mon (0) .. Sun (6) minutes
  const weeklyMinutes = [0, 0, 0, 0, 0, 0, 0];
  const todayIdx = (today.getDay() + 6) % 7;
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - todayIdx);
  const mondayKey = localDayKey(monday);
  const nextMondayKey = localDayKey(addDays(monday, 7));

  for (const s of completed) {
    const end = new Date(s.endedAt);
    const key = localDayKey(end);
    if (key >= mondayKey && key < nextMondayKey) {
      const idx = (end.getDay() + 6) % 7;
      weeklyMinutes[idx] += s.actualSeconds / 60;
    }
  }

  const lastCompleted = completed.length > 0 ? completed[0] : null;

  return {
    totalCompleted,
    totalMinutes,
    streak,
    weeklyMinutes: weeklyMinutes.map((m) => Math.round(m)),
    lastCompleted,
  };
}

export function useSessionStore(repo: SessionRepository = defaultSessionRepo) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loaded, setLoaded] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    repo.list().then((remote) => {
      if (!mountedRef.current) return;
      // MERGE with in-memory sessions so a slow load never erases a just-recorded session
      setSessions((current) => mergeSessions(current, remote));
      setLoaded(true);
    });
    return () => {
      mountedRef.current = false;
    };
  }, [repo]);

  const recordSession = async (session: Session) => {
    setSessions((current) => mergeSessions(current, [session]).slice(0, MAX_SESSIONS));
    await repo.add(session);
  };

  const stats = useMemo(() => computeStats(sessions), [sessions]);

  return { sessions, stats, loaded, recordSession };
}
