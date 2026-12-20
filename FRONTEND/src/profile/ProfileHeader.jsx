import { Pencil } from "lucide-react";

function getInitials(name) {
  const parts = (name || "V").trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

export default function ProfileHeader({ profile, onEdit, isEditing }) {
  const initials = getInitials(profile.name);
  const meta = [profile.department, profile.year, profile.college]
    .filter(Boolean)
    .join(" • ");

  return (
    <section className="card bg-sage">
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-between">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full bg-ivory text-2xl font-bold text-ink shadow-soft sm:size-24">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={`${profile.name || "User"} avatar`}
                className="size-full object-cover"
              />
            ) : (
              <span aria-hidden="true">{initials}</span>
            )}
          </div>
          <div className="min-w-0 space-y-1">
            <h2 className="text-2xl font-bold tracking-tight break-words">
              {profile.name || "Student"}
            </h2>
            {meta && <p className="text-xs font-semibold text-ink/75 sm:text-sm">{meta}</p>}
            <p className="max-w-md text-sm leading-relaxed text-ink/85 break-words">
              {profile.bio || "Add a short bio to tell yourself what keeps you grounded."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onEdit}
          aria-expanded={isEditing}
          className="btn-primary shrink-0"
        >
          <Pencil size={15} aria-hidden="true" />
          {isEditing ? "Close Editor" : "Edit Profile"}
        </button>
      </div>
    </section>
  );
}
