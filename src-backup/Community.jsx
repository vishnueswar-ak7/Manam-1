import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowBigDown, ArrowBigUp, EyeOff, Heart, MessageCircle, Plus, X } from "lucide-react";

type Comment = { id: number; alias: string; text: string; likes?: number; liked?: boolean; gif?: string };
type Post = {
  id: number; alias: string; topic: string; title: string; body: string;
  score: number; vote: -1 | 0 | 1; comments: Comment[]; hidden?: boolean;
};

const KEY = "manam-community";
const TOPIC_KEY = "manam-topics";
const DEFAULT_TOPICS = ["Exams", "Hostel life", "Wins", "Vent", "Memes"];
const ALIASES = ["Quiet Otter", "Paper Kite", "Blue Sparrow", "Calm Panda", "Sleepy Fox"];
const randomAlias = () => ALIASES[Math.floor(Math.random() * ALIASES.length)];

// ids are timestamps, so a bigger id means a newer post
const SAMPLE: Post[] = [
  { id: 3, alias: "Quiet Otter", topic: "Exams", title: "Three internals in one week", body: "How are you all planning your revision?", score: 24, vote: 0, comments: [{ id: 31, alias: "Calm Panda", text: "Hardest subject first, 25 minutes at a time." }] },
  { id: 2, alias: "Paper Kite", topic: "Hostel life", title: "Weekends feel the longest", body: "First semester away from home. What do you do on Sundays?", score: 41, vote: 0, comments: [] },
  { id: 1, alias: "Blue Sparrow", topic: "Wins", title: "Finished my lab record!", body: "I kept avoiding it for two weeks.", score: 56, vote: 0, comments: [] },
];

const field = "w-full rounded-xl bg-ivory px-4 py-2.5 text-sm placeholder:text-ink/55";

function load(): Post[] {
  try {
    const saved = localStorage.getItem(KEY);
    return saved ? (JSON.parse(saved) as Post[]) : SAMPLE;
  } catch {
    return SAMPLE;
  }
}

function age(id: number) {
  const mins = Math.floor((Date.now() - id) / 60000);
  if (id < 1e12) return "1d"; // sample comments
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h`;
  return `${Math.floor(mins / 1440)}d`;
}

function Avatar({ name }: { name: string }) {
  const tones = ["bg-sage", "bg-blue", "bg-taupe", "bg-cream", "bg-grey"];
  return (
    <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold ${tones[name.length % tones.length]}`}>
      {name.split(" ").map((w) => w[0]).join("")}
    </span>
  );
}

function CommentSheet({ post, onChange, onClose }: { post: Post; onChange: (p: Post) => void; onClose: () => void }) {
  const [reply, setReply] = useState("");
  const [gif, setGif] = useState("");
  const [error, setError] = useState("");

  const pickGif = (file?: File) => {
    if (!file) return;
    if (file.type !== "image/gif") return setError("Please choose a GIF file.");
    if (file.size > 1024 * 1024) return setError("Choose a GIF smaller than 1 MB.");
    const reader = new FileReader();
    reader.onload = () => {
      setGif(reader.result as string);
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    input.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const addComment = (e: FormEvent) => {
    e.preventDefault();
    if (!reply.trim() && !gif) return;
    onChange({ ...post, comments: [...post.comments, { id: Date.now(), alias: randomAlias(), text: reply.trim(), gif: gif || undefined }] });
    setReply("");
    setGif("");
  };

  const like = (id: number) =>
    onChange({
      ...post,
      comments: post.comments.map((c) =>
        c.id === id ? { ...c, liked: !c.liked, likes: (c.likes ?? 0) + (c.liked ? -1 : 1) } : c,
      ),
    });

  const replyTo = (alias: string) => {
    setReply(`@${alias} `);
    input.current?.focus();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Comments" onClick={(e) => e.stopPropagation()} className="flex h-[75vh] w-full max-w-lg flex-col rounded-t-3xl bg-ivory shadow-lift">
        <div className="relative border-b border-grey py-3 text-center">
          <span className="mx-auto mb-2 block h-1 w-10 rounded-full bg-grey" />
          <h3 className="font-bold">Comments</h3>
          <button type="button" onClick={onClose} aria-label="Close comments" className="absolute right-4 top-4">
            <X size={20} />
          </button>
        </div>

        <ul className="flex-1 space-y-5 overflow-y-auto p-4">
          {post.comments.length === 0 && (
            <li className="pt-10 text-center">
              <p className="text-lg font-bold">No comments yet</p>
              <p className="text-sm text-ink/70">Start the conversation.</p>
            </li>
          )}
          {post.comments.map((c) => (
            <li key={c.id} className="flex items-start gap-3">
              <Avatar name={c.alias} />
              <div className="min-w-0 flex-1 text-sm wrap-break-word">
                <p>
                  <span className="font-bold">{c.alias}</span>
                  <span className="ml-2 text-xs text-ink/60">{age(c.id)}</span>
                </p>
                {c.text && <p className="mt-0.5">{c.text}</p>}
                {c.gif && <img src={c.gif} alt="GIF" className="mt-1.5 max-h-40 max-w-full rounded-xl" />}
                <button type="button" onClick={() => replyTo(c.alias)} className="mt-1 text-xs font-semibold text-ink/65">Reply</button>
              </div>
              <button type="button" onClick={() => like(c.id)} aria-label="Like comment" aria-pressed={!!c.liked} className="flex w-7 flex-col items-center pt-1 text-xs text-ink/65">
                <Heart size={15} className={c.liked ? "fill-[#d9480f] text-[#d9480f]" : ""} />
                {!!c.likes && c.likes}
              </button>
            </li>
          ))}
        </ul>

        <div className="border-t border-grey p-3">
          <div className="mb-2 flex justify-between px-2 text-xl">
            {["❤️", "🙌", "🔥", "👏", "🥺", "😍", "😮", "😂"].map((emoji) => (
              <button key={emoji} type="button" onClick={() => setReply(reply + emoji)} className="transition hover:scale-125">{emoji}</button>
            ))}
          </div>
          {error && <p role="alert" className="mb-2 px-2 text-sm">{error}</p>}
          {gif && (
            <div className="relative mb-2 ml-11 w-fit">
              <img src={gif} alt="Selected GIF" className="h-24 rounded-xl" />
              <button type="button" onClick={() => setGif("")} aria-label="Remove GIF" className="absolute -right-2 -top-2 rounded-full bg-ink p-1 text-ivory">
                <X size={14} />
              </button>
            </div>
          )}
          <form onSubmit={addComment} className="flex items-center gap-2">
            <Avatar name="You" />
            <input ref={input} value={reply} onChange={(e) => setReply(e.target.value)} maxLength={300} placeholder="Add a comment..." aria-label="Comment" className="min-w-0 flex-1 rounded-full border border-grey bg-white/60 px-4 py-2.5 text-sm" />
            <label className="cursor-pointer rounded-lg border border-ink px-1.5 py-0.5 text-xs font-bold focus-within:outline-2">
              GIF
              <input type="file" accept="image/gif" aria-label="Add GIF" className="sr-only" onChange={(e) => { pickGif(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            <button type="submit" disabled={!reply.trim() && !gif} className="px-2 text-sm font-bold disabled:opacity-40">Post</button>
          </form>
        </div>
      </div>
    </div>
  );
}

function loadTopics(): string[] {
  try {
    const saved = localStorage.getItem(TOPIC_KEY);
    return saved ? (JSON.parse(saved) as string[]) : DEFAULT_TOPICS;
  } catch {
    return DEFAULT_TOPICS;
  }
}

function PostCard({ post, onChange }: { post: Post; onChange: (p: Post) => void }) {
  const [open, setOpen] = useState(false);

  const vote = (v: 1 | -1) => {
    const next = post.vote === v ? 0 : v; // clicking again removes your vote
    onChange({ ...post, vote: next, score: post.score - post.vote + next });
  };

  return (
    <li className="flex gap-3 rounded-2xl bg-white/55 p-4 shadow-soft transition hover:shadow-lift">
      <div className="flex flex-col items-center gap-1">
        <button type="button" onClick={() => vote(1)} aria-label="Upvote" aria-pressed={post.vote === 1} className="rounded-lg p-1 hover:bg-cream">
          <ArrowBigUp size={22} className={post.vote === 1 ? "fill-ink" : ""} />
        </button>
        <span className="text-sm font-bold">{post.score}</span>
        <button type="button" onClick={() => vote(-1)} aria-label="Downvote" aria-pressed={post.vote === -1} className="rounded-lg p-1 hover:bg-cream">
          <ArrowBigDown size={22} className={post.vote === -1 ? "fill-ink" : ""} />
        </button>
      </div>

      <div className="min-w-0 flex-1 wrap-break-word">
        <p className="text-xs text-ink/70">
          <span className="mr-2 rounded-full bg-cream px-2.5 py-1 font-semibold text-ink">{post.topic}</span>
          posted by {post.alias}
        </p>
        <h2 className="mt-2 font-bold">{post.title}</h2>
        {post.body && <p className="mt-1 text-sm leading-relaxed">{post.body}</p>}

        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="btn-soft">
            <MessageCircle size={15} aria-hidden /> {post.comments.length} comments
          </button>
          <button type="button" onClick={() => onChange({ ...post, hidden: true })} className="btn-soft">
            <EyeOff size={15} aria-hidden /> Hide
          </button>
        </div>

        {open && <CommentSheet post={post} onChange={onChange} onClose={() => setOpen(false)} />}
      </div>
    </li>
  );
}

export default function Community() {
  const [posts, setPosts] = useState<Post[]>(load);
  const [topic, setTopic] = useState("All");
  const [sort, setSort] = useState<"Top" | "New">("Top");
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [topics, setTopics] = useState<string[]>(loadTopics);
  const [newTopic, setNewTopic] = useState(topics[0] ?? "General");
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    localStorage.setItem(TOPIC_KEY, JSON.stringify(topics));
  }, [topics]);

  const addTopic = (e: FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    // don't create the same category twice ("exams" and "Exams")
    const found = ["All", ...topics].find((t) => t.toLowerCase() === clean.toLowerCase());
    if (!found) setTopics([...topics, clean]);
    setTopic(found ?? clean);
    if (found !== "All") setNewTopic(found ?? clean);
    setName("");
    setAdding(false);
  };

  // posts in a removed category still appear under "All"
  const removeTopic = () => {
    if (!window.confirm(`Remove the "${topic}" category? Its posts stay under All.`)) return;
    const rest = topics.filter((t) => t !== topic);
    setTopics(rest);
    setNewTopic(rest[0] ?? "General");
    setTopic("All");
  };

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(posts));
    } catch {
      window.alert("Browser storage is full, so this change will be lost on refresh.");
    }
  }, [posts]);

  const createPost = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setPosts([{ id: Date.now(), alias: randomAlias(), topic: newTopic, title: title.trim(), body: body.trim(), score: 1, vote: 1, comments: [] }, ...posts]);
    setTitle("");
    setBody("");
    setCreating(false);
    setTopic("All");
    setSort("New");
  };

  const visible = posts
    .filter((p) => !p.hidden && (topic === "All" || p.topic === topic))
    .sort((a, b) => (sort === "Top" ? b.score - a.score : b.id - a.id));

  const chip = (active: boolean) =>
    `rounded-full px-4 py-1.5 text-sm font-semibold transition ${active ? "bg-ink text-ivory" : "bg-white/55 hover:bg-cream"}`;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Community</h1>
          <p className="mt-1 text-ink/75">Post anonymously. Be kind.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setCreating(!creating)}>
          <Plus size={16} aria-hidden /> {creating ? "Cancel" : "Create Post"}
        </button>
      </header>

      {creating && (
        <form onSubmit={createPost} className="space-y-3 rounded-2xl bg-taupe p-4">
          <select value={newTopic} onChange={(e) => setNewTopic(e.target.value)} aria-label="Topic" className={field}>
            {(topics.length ? topics : ["General"]).map((t) => <option key={t}>{t}</option>)}
          </select>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Title" aria-label="Title" className={field} />
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} maxLength={1000} placeholder="Share what's on your mind" aria-label="Post text" className={field} />
          <button type="submit" className="btn-primary">Post</button>
        </form>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {["All", ...topics].map((t) => (
          <button key={t} type="button" onClick={() => setTopic(t)} aria-pressed={topic === t} className={chip(topic === t)}>{t}</button>
        ))}
        {adding ? (
          <form onSubmit={addTopic} className="flex gap-2">
            <input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="Category name" aria-label="Category name" className="w-40 rounded-full border border-grey bg-white/60 px-4 py-1.5 text-sm" />
            <button type="submit" className={chip(true)}>Add</button>
            <button type="button" onClick={() => { setAdding(false); setName(""); }} className={chip(false)}>Cancel</button>
          </form>
        ) : (
          <button type="button" onClick={() => setAdding(true)} className="rounded-full border border-dashed border-ink/50 px-4 py-1.5 text-sm font-semibold hover:bg-cream">+ New category</button>
        )}
        {topic !== "All" && (
          <button type="button" onClick={removeTopic} className="text-sm font-semibold underline">Remove "{topic}"</button>
        )}
        <span className="mx-1 h-5 w-px bg-grey" />
        {(["Top", "New"] as const).map((s) => (
          <button key={s} type="button" onClick={() => setSort(s)} aria-pressed={sort === s} className={chip(sort === s)}>{s}</button>
        ))}
      </div>

      {visible.length === 0 && <p className="text-ink/75">No posts here yet. Start the conversation.</p>}

      <ul className="space-y-3">
        {visible.map((p) => (
          <PostCard key={p.id} post={p} onChange={(next) => setPosts((all) => all.map((x) => (x.id === next.id ? next : x)))} />
        ))}
      </ul>
    </div>
  );
}
