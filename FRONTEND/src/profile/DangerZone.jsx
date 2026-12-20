import { useState } from "react";
import { LogOut, Trash2 } from "lucide-react";

export default function DangerZone() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const handleLogout = () => {
    if (!window.confirm("Log out of Manam on this device?")) return;
    try {
      localStorage.removeItem("manam-remember");
    } catch {
      // Ignore storage errors
    }
    window.location.reload();
  };

  const handleDeleteAll = (e) => {
    e.preventDefault();
    if (confirmText.trim() !== "DELETE") return;

    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith("manam-") || key === "manam_ai_companion_history_v1")) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => localStorage.removeItem(key));
    } catch {
      // Ignore storage errors
    }
    window.location.reload();
  };

  return (
    <section
      aria-label="Account actions"
      className="mt-4 rounded-3xl border border-ink/25 bg-ivory/60 p-5 shadow-soft sm:p-6"
    >
      <h2 className="text-lg font-bold tracking-tight text-ink">Account & Data Reset</h2>
      <p className="mt-1 text-sm text-ink/75">
        Log out of this browser or permanently clear all Manam data stored locally on this device.
      </p>

      <div className="mt-4 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleLogout}
          className="btn-soft border border-ink/20 bg-ivory"
        >
          <LogOut size={15} aria-hidden="true" />
          Log out
        </button>

        <button
          type="button"
          onClick={() => {
            setConfirmOpen(!confirmOpen);
            setConfirmText("");
          }}
          aria-expanded={confirmOpen}
          className="btn-soft border border-ink/30 bg-cream"
        >
          <Trash2 size={15} aria-hidden="true" />
          Delete my account and data
        </button>
      </div>

      {confirmOpen && (
        <form
          onSubmit={handleDeleteAll}
          className="mt-4 space-y-3 rounded-2xl border border-ink/25 bg-white/60 p-4"
        >
          <p className="text-sm font-medium text-ink">
            This will remove all keys starting with <code className="font-bold">manam-</code>{" "}
            (profile, notes, community posts, streaks, and settings) and reload the app. Type{" "}
            <strong>DELETE</strong> to confirm.
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type DELETE"
              aria-label="Type DELETE to confirm account deletion"
              className="min-w-0 flex-1 rounded-2xl border border-ink/25 bg-ivory px-4 py-2 text-sm text-ink placeholder:text-ink/50"
            />
            <button
              type="submit"
              disabled={confirmText.trim() !== "DELETE"}
              className="btn-primary disabled:cursor-not-allowed disabled:opacity-45"
            >
              Confirm Delete
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmOpen(false);
                setConfirmText("");
              }}
              className="btn-soft"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
