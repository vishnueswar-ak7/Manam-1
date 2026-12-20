import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronDown, ChevronUp, ExternalLink, Play, ThumbsUp, X } from "lucide-react";
import CrisisBanner from "../ai-companion/CrisisBanner";
import { ANSWER_OPTIONS, CATEGORIES, QUESTIONS, analyzeAnswers, buildFeed, youtubeUrl } from "./recommend";

const KEY = "manam-videos"; // sessionStorage: cleared when the tab closes, never leaves this device
const EMPTY = { answers: {}, submitted: false, selected: null, weights: {}, dismissed: [] };

function load() {
    try {
        const raw = sessionStorage.getItem(KEY);
        return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
    }
    catch {
        return EMPTY;
    }
}

/* ---------- Shorts-style vertical feed ---------- */
function ReelsFeed({ items, onHelpful, onDismiss, children }) {
    const [active, setActive] = useState(0);
    const scroller = useRef(null);
    const slides = useRef([]);
    const last = Math.max(0, items.length - 1);
    const current = Math.min(active, last);

    // the slide that is mostly in view is the one that plays
    useEffect(() => {
        const root = scroller.current;
        if (!root)
            return;
        const io = new IntersectionObserver((entries) => entries.forEach((e) => {
            if (e.isIntersecting)
                setActive(slides.current.indexOf(e.target));
        }), { root, threshold: 0.6 });
        slides.current.forEach((el) => el && io.observe(el));
        return () => io.disconnect();
    }, [items]);

    const goTo = (i) => {
        const root = scroller.current;
        if (root)
            root.scrollTo({ top: Math.max(0, Math.min(i, last)) * root.clientHeight, behavior: "smooth" });
    };
    const onKey = (e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); goTo(current + 1); }
        if (e.key === "ArrowUp") { e.preventDefault(); goTo(current - 1); }
    };

    if (items.length === 0) {
        return <p className="text-sm text-ink/75">You have cleared every video here. Retake the questions for a fresh set.</p>;
    }

    return (<div className="grid gap-5 sm:grid-cols-[17rem_1fr]">
      <div className="relative mx-auto h-[30rem] w-[17rem] overflow-hidden rounded-[2rem] border-4 border-ivory bg-ink shadow-lift">
        <div ref={scroller} onKeyDown={onKey} tabIndex={0} aria-label="Video feed. Use arrow keys or scroll." className="h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain [scrollbar-width:none] focus:outline-none [&::-webkit-scrollbar]:hidden">
          {items.map((v, i) => (<div key={v.query} ref={(el) => { slides.current[i] = el; }} className="relative h-full w-full snap-start snap-always">
              {v.videoId && i === current ? (<iframe className="h-full w-full" src={`https://www.youtube.com/embed/${v.videoId}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=${v.videoId}`} title={v.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/>) : v.videoId ? (<button type="button" onClick={() => goTo(i)} aria-label={`Play ${v.title}`} className="relative h-full w-full">
                  <img src={`https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`} alt="" className="h-full w-full object-cover"/>
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="grid size-14 place-items-center rounded-full bg-ivory/90"><Play size={22} fill="currentColor" aria-hidden/></span>
                  </span>
                </button>) : (<div className="flex h-full flex-col items-center justify-center gap-4 bg-blue px-6 text-center">
                  <span className="grid size-16 place-items-center rounded-full bg-ivory"><Play size={24} fill="currentColor" aria-hidden/></span>
                  <p className="text-lg font-bold leading-snug">{v.title}</p>
                  <a href={youtubeUrl(v.query)} target="_blank" rel="noopener noreferrer" className="btn-primary px-4 py-2 text-xs">
                    Watch on YouTube <ExternalLink size={13} aria-hidden/>
                  </a>
                </div>)}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-4 pr-16 pt-16 text-ivory">
                <span className="rounded-full bg-ivory/25 px-2.5 py-0.5 text-[11px] font-medium">{v.tag}</span>
                <p className="mt-2 text-sm font-semibold leading-snug">{v.title}</p>
              </div>

              <div className="absolute bottom-5 right-2.5 flex flex-col gap-2.5">
                <button type="button" onClick={() => onHelpful(v.query)} aria-label={`Helpful: ${v.title}`} className="grid size-10 place-items-center rounded-full bg-ivory/90 text-ink transition hover:bg-sage"><ThumbsUp size={16} aria-hidden/></button>
                <button type="button" onClick={() => onDismiss(v.query)} aria-label={`Not for me: ${v.title}`} className="grid size-10 place-items-center rounded-full bg-ivory/90 text-ink transition hover:bg-taupe"><X size={16} aria-hidden/></button>
              </div>
            </div>))}
        </div>

        <div className="absolute right-2.5 top-3 flex flex-col gap-1.5">
          <button type="button" onClick={() => goTo(current - 1)} disabled={current === 0} aria-label="Previous video" className="grid size-8 place-items-center rounded-full bg-ivory/85 text-ink disabled:opacity-40"><ChevronUp size={16} aria-hidden/></button>
          <button type="button" onClick={() => goTo(current + 1)} disabled={current === last} aria-label="Next video" className="grid size-8 place-items-center rounded-full bg-ivory/85 text-ink disabled:opacity-40"><ChevronDown size={16} aria-hidden/></button>
        </div>
        <div className="pointer-events-none absolute left-3 top-4 rounded-full bg-ivory/85 px-2.5 py-1 text-[11px] font-semibold text-ink">
          {current + 1} / {items.length}
        </div>
      </div>

      <div className="min-w-0">
        <p className="mb-2 text-sm font-semibold">Up next</p>
        <ul className="space-y-2">
          {items.map((v, i) => (<li key={v.query}>
              <button type="button" onClick={() => goTo(i)} aria-current={i === current ? "true" : undefined} className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm transition ${i === current ? "bg-ink text-ivory" : "bg-white/55 hover:bg-white/85"}`}>
                <Play size={14} className="shrink-0" aria-hidden/>
                <span className="min-w-0 flex-1 truncate">{v.title}</span>
                <span className="shrink-0 text-xs opacity-70">{v.tag}</span>
              </button>
            </li>))}
        </ul>
        {children}
      </div>
    </div>);
}

/* ---------- Page ---------- */
export default function Videos({ onGo }) {
    const [state, setState] = useState(load);
    useEffect(() => {
        try {
            sessionStorage.setItem(KEY, JSON.stringify(state));
        }
        catch { /* storage unavailable: the page still works for this visit */ }
    }, [state]);

    const analysis = useMemo(() => (state.submitted ? analyzeAnswers(state.answers) : null), [state.submitted, state.answers]);
    const categoryId = state.selected ?? analysis?.ranked[0]?.id ?? "general";
    const category = CATEGORIES[categoryId] ?? CATEGORIES.general;
    const feed = useMemo(() => buildFeed(categoryId, state.weights, state.dismissed), [categoryId, state.weights, state.dismissed]);

    const answered = QUESTIONS.filter((q) => state.answers[q.id] !== undefined).length;
    const ready = answered === QUESTIONS.length;
    const retake = () => setState((s) => ({ ...EMPTY, weights: s.weights, dismissed: s.dismissed }));
    const markHelpful = (query) => setState((s) => ({ ...s, weights: { ...s.weights, [query]: Math.min(1.5, (s.weights[query] ?? 1) + 0.1) } }));
    const dismiss = (query) => setState((s) => ({ ...s, dismissed: [...s.dismissed, query] }));

    return (<div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Videos for you</h1>
        <p className="mt-2 max-w-xl text-ink/75">
          Answer a few quick questions and Manam will pick videos that fit what you have been going through. Your answers stay on this device.
        </p>
      </header>

      {!state.submitted ? (<section className="card bg-cream">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <h2 className="text-lg font-bold tracking-tight">Over the last 2 weeks, how often did this happen?</h2>
            <span className="text-sm text-ink/75">{answered} of {QUESTIONS.length}</span>
          </div>
          <ol className="space-y-5">
            {QUESTIONS.map((q, i) => (<li key={q.id}>
                <p className="mb-2 text-sm font-medium">{i + 1}. {q.text}</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label={q.text}>
                  {ANSWER_OPTIONS.map((opt, v) => {
                    const on = state.answers[q.id] === v;
                    return (<button key={opt} type="button" aria-pressed={on} onClick={() => setState((s) => ({ ...s, answers: { ...s.answers, [q.id]: v } }))} className={`rounded-xl px-2 py-2.5 text-xs font-semibold transition ${on ? "bg-ink text-ivory" : "bg-ivory hover:bg-taupe"}`}>
                        {opt}
                      </button>);
                })}
                </div>
              </li>))}
          </ol>
          <button type="button" disabled={!ready} onClick={() => setState((s) => ({ ...s, submitted: true, selected: null }))} className="btn-primary mt-6 disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-none">
            Show my videos <ArrowRight size={16} aria-hidden/>
          </button>
          <p className="mt-4 text-xs text-ink/75">
            This is not a diagnosis. Videos are self-help, not treatment. If you are struggling, please talk to a counsellor or someone you trust.
          </p>
        </section>) : analysis?.crisis ? (<section className="space-y-4">
          <CrisisBanner />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" onClick={() => onGo("AI Companion")}>Talk to your AI Companion</button>
            <button type="button" className="btn-soft" onClick={retake}>Start again</button>
          </div>
        </section>) : (<>
          <section className="card bg-sage">
            <p className="text-sm text-ink/80">
              {analysis.ranked.length > 0 ? "Your answers point most to" : "Your answers look fairly settled. Here is some general wellbeing content."}
            </p>
            {analysis.ranked.length > 0 && (<div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Categories from your answers">
                {analysis.ranked.map((r) => {
                    const on = categoryId === r.id;
                    return (<button key={r.id} type="button" aria-pressed={on} onClick={() => setState((s) => ({ ...s, selected: r.id }))} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-ink text-ivory" : "bg-ivory hover:bg-cream"}`}>
                      {CATEGORIES[r.id].label}
                    </button>);
                })}
              </div>)}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink/75">Not a diagnosis. Videos are self-help, not treatment.</p>
              <button type="button" className="btn-soft bg-ivory py-2 text-xs" onClick={retake}>Retake questions</button>
            </div>
          </section>

          <section className="card bg-taupe">
            <h2 className="mb-5 text-lg font-bold tracking-tight">Videos for {category.label.toLowerCase()}</h2>
            <ReelsFeed key={categoryId} items={feed} onHelpful={markHelpful} onDismiss={dismiss}>
              {category.tips.length > 0 && (<div className="mt-4 flex flex-wrap gap-2">
                  {category.tips.map((t) => (<button key={t.text} type="button" onClick={() => onGo(t.go)} className="btn-soft bg-ivory text-left text-xs">
                      {t.text}
                    </button>))}
                </div>)}
            </ReelsFeed>
          </section>
        </>)}
    </div>);
}
