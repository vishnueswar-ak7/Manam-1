import { useEffect, useState } from "react";
import { Angry, Annoyed, ArrowRight, Bell, Bot, Check, FileText, Flame, Flower2, Frown, Heart, Home, MessageCircle, Meh, Moon, PlayCircle, Plus, Smile, StickyNote, User, Users, X, } from "lucide-react";
import "./App.css";
import Streak, { useStreak, nextMilestone, dayKey } from "./Streak";
import Community from "./Community";
import StickyNotes, { useNotes } from "./StickyNotes";
import AICompanion from "./ai-companion/AICompanion";
import Profile from "./profile/Profile";
import Videos from "./videos/Videos";
import MindfulSpace from "./mindful/MindfulSpace";
import ResumeBuilder from "./resume/ResumeBuilder";
import BackgroundMusic from "./Music/BackgroundMusic";
const NAV = [
    { label: "Home", short: "Home", icon: Home },
    { label: "AI Companion", short: "AI", icon: Bot },
    { label: "Community", short: "Community", icon: Users },
    { label: "Sticky Notes", short: "Notes", icon: StickyNote },
    { label: "Streak", short: "Streak", icon: Flame },
    { label: "Mindful Space", short: "Mindful", icon: Flower2 },
    { label: "Videos", short: "Videos", icon: PlayCircle },
    { label: "Resume Builder", short: "Resume", icon: FileText },
    { label: "Profile", short: "Profile", icon: User },
];
const MOODS = [
    { label: "Happy", icon: Smile, reply: "Love that. Note down what made today good." },
    { label: "Normal", icon: Meh, reply: "A steady day counts too." },
    { label: "Stressed", icon: Angry, reply: "Try one small task first. The rest can wait a few minutes." },
    { label: "Sad", icon: Frown, reply: "Sorry it's a heavy one. Talking to someone you trust can help." },
    { label: "Tired", icon: Moon, reply: "Be gentle with yourself. A short break is allowed." },
    { label: "Anxious", icon: Annoyed, reply: "Breathe out slowly. You only need to take the next step." },
];
const POSTS = [
    { id: 1, alias: "Quiet Otter", time: "18m ago", topic: "Exams", text: "Three internals in one week. How are you all planning your revision?", hearts: 24, replies: 9 },
    { id: 2, alias: "Paper Kite", time: "1h ago", topic: "Hostel life", text: "First semester away from home. Weekends feel the longest.", hearts: 41, replies: 17 },
    { id: 3, alias: "Blue Sparrow", time: "3h ago", topic: "Wins", text: "Finally finished the lab record I kept avoiding.", hearts: 56, replies: 6 },
];

function CardHeader({ title, subtitle, action }) {
    return (<div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold tracking-tight">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-ink/75">{subtitle}</p>}
      </div>
      {action}
    </div>);
}
function NavButton({ label, text, icon: Icon, active, compact, onClick }) {
    return (<button type="button" onClick={onClick} aria-label={label} aria-current={active ? "page" : undefined} className={`flex items-center rounded-2xl font-semibold transition duration-200 ${compact ? "min-w-0 flex-1 flex-col gap-1 py-2 text-[10px]" : "w-full gap-3 px-4 py-3 text-sm hover:translate-x-1"} ${active ? "bg-ink text-ivory shadow-soft" : "text-ink/80 hover:bg-cream"}`}>
      <Icon size={compact ? 19 : 18} aria-hidden/>
      <span>{text}</span>
    </button>);
}
function Header({ onProfile }) {
    const [open, setOpen] = useState(false);
    const [unread, setUnread] = useState(true);
    return (<header className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Hey, Welcome Back!</h1>
        <p className="mt-1 text-sm text-ink/75 sm:text-base">One calm step at a time. You're doing better than you think.</p>
      </div>
      <div className="relative flex shrink-0 items-center gap-2 sm:gap-3">
        <button type="button" aria-label={unread ? "Notifications, unread" : "Notifications"} aria-expanded={open} onClick={() => { setOpen(!open); setUnread(false); }} className="relative grid size-11 place-items-center rounded-full bg-white/60 shadow-soft transition hover:-translate-y-0.5">
          <Bell size={19} aria-hidden/>
          {unread && <span className="absolute right-3 top-3 size-2 rounded-full bg-ink ring-2 ring-ivory"/>}
        </button>
        <button type="button" aria-label="Open profile" onClick={onProfile} className="grid size-11 place-items-center rounded-full bg-blue text-sm font-bold shadow-soft transition hover:-translate-y-0.5">
          V
        </button>
        {open && (<div className="absolute right-0 top-14 z-20 w-64 rounded-2xl bg-white p-4 text-sm shadow-lift">
            <p className="font-semibold">Paper Kite got 3 new replies</p>
            <p className="mt-1 text-ink/70">In a discussion you follow.</p>
          </div>)}
      </div>
    </header>);
}
function MoodCheckIn({ mood, onSelect }) {
    const selected = MOODS.find((m) => m.label === mood);
    return (<section className="card bg-white/55">
      <CardHeader title="How are you feeling today?" subtitle="Pick what fits best. You can change it anytime."/>
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
        {MOODS.map(({ label, icon: Icon }) => {
            const active = mood === label;
            return (<button key={label} type="button" aria-pressed={active} onClick={() => onSelect(label)} className={`flex flex-col items-center gap-2 rounded-2xl py-4 text-xs font-semibold transition duration-200 hover:-translate-y-1 ${active ? "bg-ink text-ivory shadow-lift" : "bg-ivory hover:bg-cream"}`}>
              <Icon size={26} strokeWidth={1.7} aria-hidden/>
              {label}
            </button>);
        })}
      </div>
      <p aria-live="polite" className="mt-4 min-h-5 text-sm text-ink/80">
        {selected ? selected.reply : "Your check-in keeps your streak going."}
      </p>
    </section>);
}
/** Original meme-style illustration: a cat insisting everything is fine. */
function CatMeme() {
    return (<figure className="float mx-auto w-36 shrink-0 rotate-2 rounded-2xl bg-ivory p-2 text-center shadow-soft">
      <figcaption className="text-[11px] font-bold uppercase tracking-wide">Me: "I'm fine"</figcaption>
      <svg viewBox="0 0 120 92" className="w-full" role="img" aria-label="A tired cat holding a mug">
        <path d="M28 40 30 10 50 25Q60 22 70 25L90 10 92 40Q100 78 60 80 20 78 28 40Z" fill="#cfcbca" stroke="#343638" strokeWidth="2.5" strokeLinejoin="round"/>
        <path d="M40 43h13M67 43h13" stroke="#343638" strokeWidth="3" strokeLinecap="round"/>
        <path d="M43 49q4 3 8 0M69 49q4 3 8 0" stroke="#343638" strokeWidth="1.5" fill="none"/>
        <path d="m56 54 4 4 4-4M52 63q8-4 16 0" stroke="#343638" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        <rect x="44" y="68" width="30" height="22" rx="5" fill="#aebcc5" stroke="#343638" strokeWidth="2.5"/>
        <path d="M74 73q12 1 0 12" fill="none" stroke="#343638" strokeWidth="2.5"/>
      </svg>
      <p className="text-[11px] font-bold uppercase tracking-wide">Also me at 2 AM</p>
    </figure>);
}
function CompanionCard({ onStart }) {
    return (<section className="card flex flex-col items-center gap-5 bg-blue sm:flex-row sm:justify-between">
      <div className="text-center sm:text-left">
        <h2 className="text-xl font-bold tracking-tight">Need someone to talk to?</h2>
        <p className="mb-5 mt-2 max-w-xs text-sm text-ink/85">Your AI companion is ready to listen, whether it's exam stress or just a long day.</p>
        <button type="button" className="btn-primary" onClick={onStart}>
          <MessageCircle size={17} aria-hidden/> Start Conversation
        </button>
      </div>
      <CatMeme />
    </section>);
}
function StreakCard({ streak }) {
    const { current: count, longest, checkedIn, done: checked } = streak;
    const goal = nextMilestone(count);
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const now = new Date();
    const today = (now.getDay() + 6) % 7; // Monday = 0
    return (<section className="card flex flex-col bg-taupe">
      <CardHeader title="Daily Streak" subtitle={checkedIn ? "Today is done. Nice work." : "Check in to keep it alive."}/>
      <div className="mb-6 flex items-center gap-4">
        <div className="grid size-20 place-items-center rounded-full bg-ivory shadow-soft">
          <Flame size={42} className="float fill-[#f59f3a] text-[#d9480f]" strokeWidth={1.5} aria-hidden/>
        </div>
        <p>
          <span className="block text-5xl font-bold leading-none tracking-tight">{count}</span>
          <span className="text-sm font-semibold text-ink/75">day streak</span>
        </p>
      </div>
      <ul className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold">
        {days.map((day, i) => {
            const done = checked.has(dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - today + i)));
            return (<li key={day} className="flex flex-col items-center gap-1.5">
              <span aria-label={`${day}: ${done ? "completed" : "not completed"}`} role="img" className={`grid aspect-square w-full max-w-9 place-items-center rounded-full transition ${done ? "bg-ink text-ivory" : "bg-ivory"} ${i === today ? "ring-2 ring-ink ring-offset-2 ring-offset-taupe" : ""}`}>
                {done && <Check size={14} strokeWidth={3}/>}
              </span>
              {day}
            </li>);
        })}
      </ul>
      <div className="mt-6 rounded-2xl bg-ivory p-4 xl:mt-auto">
        <div className="flex justify-between text-sm font-semibold">
          <span>Next milestone</span>
          <span>{count} / {goal} days</span>
        </div>
        <div role="progressbar" aria-label="Progress to next milestone" aria-valuenow={count} aria-valuemin={0} aria-valuemax={goal} className="mt-3 h-2 rounded-full bg-grey">
          <div className="h-full rounded-full bg-ink transition-all duration-500" style={{ width: `${(count / goal) * 100}%` }}/>
        </div>
        <p className="mt-3 text-xs text-ink/75">Your longest streak so far is {longest} {longest === 1 ? "day" : "days"}.</p>
      </div>
    </section>);
}
function NotesPreview({ notes, setNotes }) {
    const [draft, setDraft] = useState("");
    const [adding, setAdding] = useState(false);
    const save = (e) => {
        e.preventDefault();
        if (!draft.trim())
            return;
        setNotes([{ id: Date.now(), title: "New note", body: draft.trim(), tone: "bg-blue" }, ...notes]);
        setDraft("");
        setAdding(false);
    };
    return (<section className="card bg-white/55">
      <CardHeader title="Sticky Notes" action={<button type="button" className="btn-primary" onClick={() => setAdding(!adding)}>
            {adding ? <X size={16} aria-hidden/> : <Plus size={16} aria-hidden/>}
            {adding ? "Cancel" : "Create Note"}
          </button>}/>
      {adding && (<form onSubmit={save} className="mb-4 flex gap-2">
          <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={100} placeholder="What's on your mind?" aria-label="Note text" className="min-w-0 flex-1 rounded-full bg-ivory px-4 text-sm placeholder:text-ink/60"/>
          <button type="submit" className="btn-soft bg-sage">Save</button>
        </form>)}
      <ul className="grid gap-3 sm:grid-cols-3">
        {notes.slice(0, 3).map((n) => (<li key={n.id} className={`${n.tone} min-h-32 rounded-2xl p-4 shadow-soft transition duration-200 odd:-rotate-1 even:rotate-1 hover:rotate-0 hover:scale-[1.02]`}>
            <h3 className="text-sm font-bold">{n.title}</h3>
            <p className="mt-2 text-sm leading-relaxed wrap-break-word text-ink/85">{n.body}</p>
          </li>))}
      </ul>
    </section>);
}
function CommunityPreview({ onView }) {
    const [liked, setLiked] = useState([]);
    const toggle = (id) => setLiked(liked.includes(id) ? liked.filter((x) => x !== id) : [...liked, id]);
    return (<section className="card bg-sage">
      <CardHeader title="Community" subtitle="Anonymous conversations from students like you." action={<button type="button" className="btn-soft" onClick={onView}>
            View Community <ArrowRight size={15} aria-hidden/>
          </button>}/>
      <ul className="grid gap-3 md:grid-cols-3">
        {POSTS.map((p) => {
            const isLiked = liked.includes(p.id);
            return (<li key={p.id} className="flex flex-col rounded-2xl bg-ivory p-4 transition duration-200 hover:-translate-y-1 hover:shadow-soft">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold">{p.alias}</span>
                <span className="text-ink/70">{p.time}</span>
              </div>
              <p className="my-3 flex-1 text-sm leading-relaxed">{p.text}</p>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <span className="rounded-full bg-cream px-2.5 py-1">{p.topic}</span>
                <button type="button" aria-pressed={isLiked} aria-label="Support" onClick={() => toggle(p.id)} className="ml-auto flex items-center gap-1">
                  <Heart size={14} className={isLiked ? "fill-ink" : ""} aria-hidden/> {p.hearts + (isLiked ? 1 : 0)}
                </button>
                <span className="flex items-center gap-1">
                  <MessageCircle size={14} aria-hidden/> {p.replies}
                </span>
              </div>
            </li>);
        })}
      </ul>
    </section>);
}
/* ---------- App ---------- */
const PAGE_PATHS = {
    "Home": "/",
    "AI Companion": "/ai-companion",
    "Community": "/community",
    "Sticky Notes": "/sticky-notes",
    "Streak": "/streak",
    "Mindful Space": "/mindful-space",
    "Videos": "/videos",
    "Resume Builder": "/resume-builder",
    "Profile": "/profile",
};
const pageFromPath = (path) => {
    const clean = (path || "/").replace(/\/+$/, "") || "/";
    const match = Object.entries(PAGE_PATHS).find(([, p]) => p === clean);
    return match ? match[0] : "Home";
};
export default function App() {
    const [page, setPage] = useState(() => pageFromPath(window.location.pathname));
    const [mood, setMood] = useState(null);
    const [notes, setNotes] = useNotes();
    const streak = useStreak();
    useEffect(() => {
        const onPopState = () => {
            setPage(pageFromPath(window.location.pathname));
            window.scrollTo({ top: 0 });
        };
        window.addEventListener("popstate", onPopState);
        return () => window.removeEventListener("popstate", onPopState);
    }, []);
    const go = (next) => {
        setPage(next);
        const targetPath = PAGE_PATHS[next] ?? "/";
        if (window.location.pathname !== targetPath) {
            window.history.pushState({ page: next }, "", targetPath);
        }
        window.scrollTo({ top: 0 });
    };
    return (<div className="min-h-screen lg:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-grey/60 bg-white/35 p-5 lg:flex">
        <div className="mb-10 flex items-center gap-3 px-2">
          <img src="/logo.png" alt="" className="size-12 shrink-0"/>
          <span className="text-xl font-bold tracking-tight">Manam</span>
        </div>
        <nav aria-label="Main" className="space-y-1.5">
          {NAV.map((n) => (<NavButton key={n.label} label={n.label} text={n.label} icon={n.icon} active={page === n.label} onClick={() => go(n.label)}/>))}
        </nav>
        <p className="mt-auto rounded-2xl bg-cream p-4 text-sm leading-relaxed">
          <strong className="block">A gentle reminder</strong>
          Drink some water and unclench your shoulders.
        </p>
      </aside>

      <main className="min-w-0 flex-1 px-4 pb-28 pt-6 sm:px-8 lg:pb-10 lg:pt-8">
        <div className="mx-auto max-w-6xl">
          {/* Home stays mounted so notes and likes survive navigation */}
          <div className={page === "Home" ? "space-y-5" : "hidden"}>
            <Header onProfile={() => go("Profile")}/>
            <div className="grid gap-5 pt-2 xl:grid-cols-3">
              <div className="min-w-0 space-y-5 xl:col-span-2">
                <MoodCheckIn mood={mood} onSelect={(m) => { setMood(m); streak.checkIn(); }}/>
                <CompanionCard onStart={() => go("AI Companion")}/>
              </div>
              <StreakCard streak={streak}/>
            </div>
            <NotesPreview notes={notes} setNotes={setNotes}/>
            <CommunityPreview onView={() => go("Community")}/>
          </div>

          {page === "Sticky Notes" && <StickyNotes notes={notes} setNotes={setNotes}/>}

          {page === "Community" && <Community />}
          {page === "Streak" && <Streak streak={streak}/>}
          {/* Mindful Space stays mounted so timer and audio survive navigation */}
          <div className={page === "Mindful Space" ? "" : "hidden"}>
            <MindfulSpace />
          </div>
          {page === "AI Companion" && <AICompanion />}
          {page === "Videos" && <Videos onGo={go} />}
          {page === "Resume Builder" && <ResumeBuilder />}
          {page === "Profile" && <Profile streak={streak} notes={notes} setNotes={setNotes} />}

          {page !== "Home" && page !== "Sticky Notes" && page !== "Community" && page !== "Streak" && page !== "Mindful Space" && page !== "AI Companion" && page !== "Videos" && page !== "Resume Builder" && page !== "Profile" && (<section className="card mt-16 bg-white/55 text-center">
              <h1 className="text-2xl font-bold">{page}</h1>
              <p className="mb-5 mt-2 text-ink/75">This section is coming soon.</p>
              <button type="button" className="btn-primary" onClick={() => go("Home")}>Back to Home</button>
            </section>)}
        </div>
      </main>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 flex gap-1 border-t border-grey bg-ivory/95 p-2 backdrop-blur lg:hidden">
        {NAV.map((n) => (<NavButton key={n.label} compact label={n.label} text={n.short} icon={n.icon} active={page === n.label} onClick={() => go(n.label)}/>))}
      </nav>

      <BackgroundMusic />
    </div>);
}
