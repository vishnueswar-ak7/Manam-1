import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { Plus, Trash2 } from "lucide-react";

export type Note = { id: number; title: string; body: string; tone: string };
export type NotesProps = { notes: Note[]; setNotes: Dispatch<SetStateAction<Note[]>> };

const KEY = "manam-notes";
const TONES = ["bg-sage", "bg-cream", "bg-taupe", "bg-blue"];
const SAMPLE: Note[] = [
  { id: 1, title: "Before the exam", body: "Revise graph theory proofs. Sleep by 11.", tone: "bg-sage" },
  { id: 2, title: "Small win", body: "Asked a doubt in class today without overthinking it.", tone: "bg-cream" },
  { id: 3, title: "This week", body: "Call home. Evening walk at least three times.", tone: "bg-taupe" },
];

// Keeps notes in the browser, so they survive a refresh
export function useNotes() {
  const [notes, setNotes] = useState<Note[]>(() => {
    try {
      const saved = localStorage.getItem(KEY);
      return saved ? (JSON.parse(saved) as Note[]) : SAMPLE;
    } catch {
      return SAMPLE;
    }
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(notes));
  }, [notes]);

  return [notes, setNotes] as const;
}

export default function StickyNotes({ notes, setNotes }: NotesProps) {
  const add = () =>
    setNotes([{ id: Date.now(), title: "", body: "", tone: TONES[notes.length % TONES.length] }, ...notes]);

  const update = (id: number, change: Partial<Note>) =>
    setNotes(notes.map((n) => (n.id === id ? { ...n, ...change } : n)));

  const remove = (id: number) => {
    if (window.confirm("Delete this note?")) setNotes(notes.filter((n) => n.id !== id));
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sticky Notes</h1>
          <p className="mt-1 text-ink/75">Write it down. Changes save automatically.</p>
        </div>
        <button type="button" className="btn-primary" onClick={add}>
          <Plus size={16} aria-hidden /> New Note
        </button>
      </header>

      {notes.length === 0 && <p className="text-ink/75">No notes yet. Create your first one.</p>}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {notes.map((n) => (
          <li key={n.id} className={`${n.tone} flex min-h-52 flex-col rounded-2xl p-5 shadow-soft transition hover:shadow-lift`}>
            <input
              value={n.title}
              onChange={(e) => update(n.id, { title: e.target.value })}
              placeholder="Title"
              aria-label="Title"
              className="bg-transparent font-bold placeholder:text-ink/50"
            />
            <textarea
              value={n.body}
              onChange={(e) => update(n.id, { body: e.target.value })}
              placeholder="What's on your mind?"
              aria-label="Note"
              className="mt-2 flex-1 resize-none bg-transparent text-sm leading-relaxed placeholder:text-ink/50"
            />
            <button type="button" onClick={() => remove(n.id)} aria-label="Delete note" className="self-end rounded-full p-2 hover:bg-white/50">
              <Trash2 size={16} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
