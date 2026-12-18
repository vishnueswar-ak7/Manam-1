import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, Flame, FolderOpen, Link2 } from "lucide-react";
import { MASCOT, MEME, THUMB } from "./streakImages";

const KEY = "manam-checkins";
const MILESTONES = [3, 7, 14, 30, 60, 100];
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// local date as YYYY-MM-DD
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

function stats(days: string[]) {
  const done = new Set(days);
  const today = new Date();
  // today not checked in yet? the streak is still alive from yesterday
  let cursor = done.has(dayKey(today)) ? today : addDays(today, -1);
  let current = 0;
  while (done.has(dayKey(cursor))) {
    current++;
    cursor = addDays(cursor, -1);
  }

  let longest = 0;
  let run = 0;
  let previous = "";
  for (const day of [...done].sort()) {
    const [y, m, d] = day.split("-").map(Number);
    run = previous === dayKey(new Date(y, m - 1, d - 1)) ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }
  return { current, longest, total: done.size, checkedIn: done.has(dayKey(today)), done };
}

export function useStreak() {
  const [days, setDays] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[];
    } catch {
      return [];
    }
  });

  const checkIn = () => {
    const today = dayKey(new Date());
    if (days.includes(today)) return;
    const next = [...days, today];
    localStorage.setItem(KEY, JSON.stringify(next));
    setDays(next);
  };

  return { ...stats(days), checkIn };
}

export type StreakData = ReturnType<typeof useStreak>;

export const nextMilestone = (count: number) => MILESTONES.find((m) => m > count) ?? count + 50;

function Calendar({ done }: { done: Set<string> }) {
  const now = new Date();
  const [offset, setOffset] = useState(0);
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const blanks = (first.getDay() + 6) % 7;
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();

  return (
    <section className="card bg-white/55">
      <div className="mb-4 flex items-center justify-between">
        <button type="button" onClick={() => setOffset(offset - 1)} aria-label="Previous month" className="rounded-full p-2 hover:bg-cream">
          <ChevronLeft size={18} />
        </button>
        <h2 className="text-lg font-bold">{first.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h2>
        <button type="button" onClick={() => setOffset(offset + 1)} disabled={offset === 0} aria-label="Next month" className="rounded-full p-2 hover:bg-cream disabled:opacity-30">
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold">
        {WEEK.map((d) => <span key={d} className="text-ink/65">{d}</span>)}
        {Array.from({ length: blanks }, (_, i) => <span key={`blank-${i}`} />)}
        {Array.from({ length }, (_, i) => {
          const key = dayKey(new Date(first.getFullYear(), first.getMonth(), i + 1));
          const isDone = done.has(key);
          return (
            <span
              key={key}
              title={isDone ? "Checked in" : undefined}
              className={`relative mx-auto grid size-10 place-items-center rounded-full ${isDone ? "" : "bg-ivory"} ${key === dayKey(now) ? "ring-2 ring-ink/50" : ""}`}
            >
              {isDone && <Flame size={38} strokeWidth={1} aria-label="Checked in" className="absolute fill-[#f0883e] text-[#d9480f]" />}
              <span className={`relative ${isDone ? "mt-2 font-bold text-white" : ""}`}>{i + 1}</span>
            </span>
          );
        })}
      </div>
    </section>
  );
}

const REWARD_KEY = "manam-rewards";
type Reward = { day: string; mood: string; saved?: boolean };

const MOOD_OPTIONS = [
  { label: "Semma Enjoyed! 😎", line: "Vera level, macha. Keep that energy!" },
  { label: "Somehow Survived 😅", line: "You made it through. That counts." },
  { label: "Semma Kaduppu / Exhausted 😩", line: "Rough one. Rest now, the books can wait." },
];
const CAPTION = 'Me at 2 AM: overthinking. Manam: "Vidu macha! Tea saptu pesalam!"';

const LEVELS = [
  { from: 0, name: "New Machan 👋" },
  { from: 3, name: "Regular Machan 🤝" },
  { from: 7, name: "Kadhaipoma Buddy 💬" },
  { from: 14, name: "2 AM Secret Keeper 🌙" },
  { from: 30, name: "Ultimate Meme Master 👑" },
];

const JOURNEY = [
  { day: 3, name: "Tea Kadai Bench ☕" },
  { day: 7, name: "Kadhaipoma Tier 💬" },
  { day: 14, name: "2 AM Secret Keeper 🌙" },
  { day: 30, name: "Ultimate Meme Master 👑" },
];

function loadRewards(): Reward[] {
  try {
    return JSON.parse(localStorage.getItem(REWARD_KEY) ?? "[]") as Reward[];
  } catch {
    return [];
  }
}

export default function Streak({ streak }: { streak: StreakData }) {
  const { current, longest, checkedIn, done, checkIn } = streak;
  const [rewards, setRewards] = useState<Reward[]>(loadRewards);
  const [taskDone, setTaskDone] = useState(false);
  const [note, setNote] = useState("");

  const today = dayKey(new Date());
  const reward = rewards.find((r) => r.day === today);
  const level = [...LEVELS].reverse().find((l) => current >= l.from)!;
  const nextReward = JOURNEY.find((j) => j.day > current);
  const goal = nextReward?.day ?? nextMilestone(current);
  const percent = Math.round((current / goal) * 100);
  const milestone = nextMilestone(current);

  const save = (next: Reward[]) => {
    localStorage.setItem(REWARD_KEY, JSON.stringify(next));
    setRewards(next);
  };

  // one reward per day; rating your mood also checks you in
  const claim = (mood: string) => {
    checkIn();
    if (reward) save(rewards.map((r) => (r.day === today ? { ...r, mood } : r)));
    else save([...rewards, { day: today, mood }]);
  };

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ text: CAPTION });
      else {
        await navigator.clipboard.writeText(CAPTION);
        setNote("Caption copied. Paste it anywhere!");
      }
    } catch {
      setNote("Sharing was cancelled.");
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Streak</h1>
        <p className="mt-1 text-ink/75">Show up for yourself, one day at a time. Keeping the vibe alive! 🔥</p>
      </header>

      <div className="grid gap-4 md:grid-cols-[1.7fr_1fr]">
        <section className="card bg-sage">
          <p className="mb-3 w-fit rounded-full bg-white/55 px-3 py-1 text-xs font-bold uppercase">Streak level: {level.name}</p>
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <img src={MASCOT} alt="Manam heart mascot holding tea" className="float size-36 shrink-0 rounded-full" />
            <div className="text-center sm:text-left">
              <p className="text-4xl font-bold tracking-tight">{current} Day Streak</p>
              <p className="my-2 inline-block rounded-full bg-white/55 px-3 py-1 text-xs font-bold">
                {current ? "MAJAA MODE ON 🔥" : "START YOUR STREAK ✨"}
              </p>
              <div>
                <button type="button" onClick={checkIn} disabled={checkedIn} className="btn-primary disabled:opacity-70">
                  <Check size={15} aria-hidden /> {checkedIn ? "Checked in today • Streak saved!" : "Check in today"}
                </button>
              </div>
              <p className="mt-2 text-xs">
                {nextReward ? `${goal - current} days until you unlock '${nextReward.name}'` : "You've unlocked every tier!"}
              </p>
            </div>
          </div>
        </section>

        <section className="card bg-taupe">
          <h2 className="mb-3 font-bold">Streak Stats</h2>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[["Current streak", current], ["Longest streak", longest], ["Memes unlocked", rewards.length], ["XP earned", rewards.length * 50]].map(([label, value]) => (
              <p key={label} className="rounded-xl bg-white/40 p-3">
                <span className="block text-lg font-bold">{value}</span>
                {label}
              </p>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-xs font-semibold">Next unlock: Day {goal}</p>
            <div className="grid size-14 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#343638 ${percent}%, #e1dacd 0)` }}>
              <span className="grid size-11 place-items-center rounded-full bg-taupe text-xs font-bold">{percent}%</span>
            </div>
          </div>
        </section>
      </div>

      <section className="card grid gap-5 border border-sage bg-white/45 md:grid-cols-2">
        <div>
          <h2 className="mb-3 font-bold uppercase">Task completion & reward</h2>
          <label className="flex cursor-pointer items-center gap-2 rounded-full bg-sage/60 px-4 py-2 text-sm font-semibold">
            <input type="checkbox" checked={taskDone || !!reward} disabled={!!reward} onChange={(e) => setTaskDone(e.target.checked)} className="size-4 accent-ink" />
            Daily task: 2-hour study session
          </label>
          <h3 className="mt-4 text-lg font-bold">How was the grind?</h3>
          <p className="mb-3 text-sm">Rate your mood to claim your relief meme: Epdi irundhuchu? 🤔</p>
          <div className="space-y-2">
            {MOOD_OPTIONS.map((m) => {
              const active = reward?.mood === m.label;
              return (
                <button key={m.label} type="button" onClick={() => claim(m.label)} disabled={!taskDone && !reward} aria-pressed={active}
                  className={`w-full rounded-xl border border-grey px-4 py-2.5 text-left text-sm font-semibold transition disabled:opacity-50 ${active ? "bg-[#d9784f] text-white" : "bg-ivory hover:bg-cream"}`}>
                  {m.label}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-sm">
            {reward ? MOOD_OPTIONS.find((m) => m.label === reward.mood)?.line : "Tick your task first, then pick your vibe."}
          </p>
        </div>

        <div className="rounded-2xl bg-white p-4 text-center shadow-soft">
          <h3 className="mb-3 text-sm font-bold uppercase">Your relief meme reward 🏆</h3>
          {reward ? (
            <>
              <img src={MEME} alt={CAPTION} className="mx-auto w-full max-w-xs" />
              <p className="my-3 rounded-full bg-ivory px-3 py-1.5 text-xs font-semibold">🔥 +50 Streak XP • Unlocked 'Relief Boost' meme</p>
              <div className="flex justify-center gap-3">
                <button type="button" className="btn-soft" onClick={() => save(rewards.map((r) => (r.day === today ? { ...r, saved: true } : r)))}>
                  <FolderOpen size={15} aria-hidden /> {reward.saved ? "Saved ✓" : "Save to Vault"}
                </button>
                <button type="button" className="btn-soft" onClick={share}>
                  <Link2 size={15} aria-hidden /> Share Meme
                </button>
              </div>
              <p aria-live="polite" className="mt-2 text-xs">{note}</p>
            </>
          ) : (
            <p className="grid min-h-48 place-items-center rounded-xl bg-ivory p-4 text-sm">🔒 Finish your task to unlock today's meme.</p>
          )}
          <p className="mt-1 text-xs text-ink/70">Memes in your vault: {rewards.filter((r) => r.saved).length}</p>
        </div>
      </section>

      <section className="card bg-white/55">
        <h2 className="mb-4 font-bold">Your Meme Journey & Rewards 🎁</h2>
        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <ol className="grid grid-cols-2 gap-y-4 text-center sm:grid-cols-4">
            {JOURNEY.map((j) => {
              const unlocked = longest >= j.day;
              return (
                <li key={j.day} className="px-1 text-xs">
                  <p>Day {j.day}</p>
                  <div className={`my-2 border-t-2 ${unlocked ? "border-[#d9784f]" : "border-grey"}`}>
                    <span className={`mx-auto -mt-2.5 grid size-5 place-items-center rounded-full ${unlocked ? "bg-[#d9784f] text-white" : "border-2 border-grey bg-ivory"}`}>
                      {unlocked && <Check size={12} />}
                    </span>
                  </div>
                  <p className="font-bold">{j.name}</p>
                  <p className="text-ink/65">{unlocked ? "Unlocked" : j === nextReward ? `${j.day - current} days to go` : "Locked"}</p>
                </li>
              );
            })}
          </ol>
          <div className="flex max-w-60 items-center gap-3 rounded-xl bg-ivory p-3 text-xs">
            {reward ? <img src={THUMB} alt="" className="size-12 rounded-lg" /> : <span className="text-2xl">🔒</span>}
            <p>
              <span className="block font-bold">Today's unlocked meme</span>
              {reward ? '"Vidu macha, oru coffee saptu pesalam"' : "Not unlocked yet"}
            </p>
          </div>
        </div>
      </section>

      <Calendar done={done} />

      <section className="card bg-cream">
        <p className="mb-3">
          <span className="font-bold">Milestones: </span>
          <span className="text-sm">{milestone - current} more days to reach {milestone} days</span>
        </p>
        <ul className="flex flex-wrap gap-2">
          {MILESTONES.map((m) => (
            <li key={m} className={`rounded-full px-4 py-2 text-sm font-semibold ${longest >= m ? "bg-ink text-ivory" : "bg-ivory"}`}>
              {m} days{longest >= m && " ✓"}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
