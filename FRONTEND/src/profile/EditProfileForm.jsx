import { useState } from "react";
import { Upload, X } from "lucide-react";

const MAX_AVATAR_BYTES = 1024 * 1024; // 1 MB
const fieldClass =
  "w-full rounded-2xl bg-ivory px-4 py-2.5 text-sm text-ink placeholder:text-ink/50 shadow-soft focus:outline-none";

export default function EditProfileForm({ profile, onSave, onCancel }) {
  const [name, setName] = useState(profile.name || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [college, setCollege] = useState(profile.college || "");
  const [year, setYear] = useState(profile.year || "");
  const [department, setDepartment] = useState(profile.department || "");
  const [avatar, setAvatar] = useState(profile.avatar || "");
  const [error, setError] = useState("");

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, or WebP).");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError("Avatar image must be smaller than 1 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setAvatar(String(reader.result || ""));
      setError("");
    };
    reader.onerror = () => {
      setError("Could not read that image file. Please try another one.");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError("Display name is required.");
      return;
    }
    if (cleanName.length > 50) {
      setError("Display name must be 50 characters or fewer.");
      return;
    }
    if (bio.trim().length > 160) {
      setError("Bio must be 160 characters or fewer.");
      return;
    }

    setError("");
    onSave({
      name: cleanName,
      bio: bio.trim(),
      college: college.trim(),
      year: year.trim(),
      department: department.trim(),
      avatar,
    });
  };

  return (
    <section aria-label="Edit profile" className="card bg-white/55">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight">Edit Profile</h2>
          <p className="text-sm text-ink/75">Changes are saved locally in your browser.</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel editing profile"
          className="rounded-full p-2 transition hover:bg-cream"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-cream text-lg font-bold shadow-soft">
            {avatar ? (
              <img src={avatar} alt="Avatar preview" className="size-full object-cover" />
            ) : (
              <span>{(name || "V").trim().charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="btn-soft cursor-pointer bg-ivory">
              <Upload size={15} aria-hidden="true" />
              Upload Avatar
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                aria-label="Upload avatar image under 1 MB"
                className="sr-only"
              />
            </label>
            {avatar && (
              <button
                type="button"
                onClick={() => setAvatar("")}
                className="btn-soft"
              >
                Remove
              </button>
            )}
            <p className="w-full text-xs text-ink/65">Max size: 1 MB.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="block text-xs font-bold uppercase tracking-wide text-ink/75">
              Display Name *
            </label>
            <input
              id="profile-name"
              type="text"
              required
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className={fieldClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-college" className="block text-xs font-bold uppercase tracking-wide text-ink/75">
              College
            </label>
            <input
              id="profile-college"
              type="text"
              maxLength={80}
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder="e.g. Anna University"
              className={fieldClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-department" className="block text-xs font-bold uppercase tracking-wide text-ink/75">
              Department
            </label>
            <input
              id="profile-department"
              type="text"
              maxLength={60}
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g. Computer Science"
              className={fieldClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-year" className="block text-xs font-bold uppercase tracking-wide text-ink/75">
              Year
            </label>
            <input
              id="profile-year"
              type="text"
              maxLength={20}
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="e.g. 2nd Year"
              className={fieldClass}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-bio" className="block text-xs font-bold uppercase tracking-wide text-ink/75">
            Short Bio
          </label>
          <textarea
            id="profile-bio"
            rows={3}
            maxLength={160}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="A line about you or your wellness goal..."
            className={`${fieldClass} resize-none`}
          />
          <p className="text-right text-[11px] text-ink/60">{160 - bio.length} characters left</p>
        </div>

        {error && (
          <p role="alert" className="rounded-2xl bg-taupe px-4 py-2.5 text-sm font-medium text-ink">
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          <button type="submit" className="btn-primary">
            Save Changes
          </button>
          <button type="button" onClick={onCancel} className="btn-soft">
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
