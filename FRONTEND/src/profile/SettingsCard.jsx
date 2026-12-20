import { Bell, Clock, Globe } from "lucide-react";

function Toggle({ checked, onChange, label, id }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition duration-200 ${
        checked ? "bg-ink" : "bg-grey"
      }`}
    >
      <span
        className={`block size-5 rounded-full bg-ivory shadow-soft transition-transform duration-200 ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export default function SettingsCard({ settings, onChange }) {
  return (
    <section className="card bg-white/55">
      <div className="mb-4">
        <h2 className="text-lg font-bold tracking-tight">Settings</h2>
        <p className="mt-0.5 text-sm text-ink/75">Preferences are saved automatically.</p>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ivory p-4 shadow-soft">
          <div className="flex items-start gap-3">
            <Clock size={18} className="mt-0.5 shrink-0 text-ink/80" aria-hidden="true" />
            <div>
              <label htmlFor="toggle-reminder" className="block text-sm font-bold">
                Daily reminder
              </label>
              <p className="text-xs text-ink/70">Pick a gentle time to check in each day.</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {settings.dailyReminder && (
              <input
                type="time"
                aria-label="Daily reminder time"
                value={settings.reminderTime || "20:00"}
                onChange={(e) => onChange({ reminderTime: e.target.value })}
                className="rounded-xl border border-grey bg-cream px-2.5 py-1.5 text-xs font-semibold text-ink"
              />
            )}
            <Toggle
              id="toggle-reminder"
              checked={Boolean(settings.dailyReminder)}
              onChange={(val) => onChange({ dailyReminder: val })}
              label="Toggle daily reminder"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl bg-ivory p-4 shadow-soft">
          <div className="flex items-start gap-3">
            <Bell size={18} className="mt-0.5 shrink-0 text-ink/80" aria-hidden="true" />
            <div>
              <label htmlFor="toggle-notifications" className="block text-sm font-bold">
                Notifications
              </label>
              <p className="text-xs text-ink/70">Show community replies and check-in nudges.</p>
            </div>
          </div>
          <Toggle
            id="toggle-notifications"
            checked={Boolean(settings.notifications)}
            onChange={(val) => onChange({ notifications: val })}
            label="Toggle notifications"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ivory p-4 shadow-soft">
          <div className="flex items-start gap-3">
            <Globe size={18} className="mt-0.5 shrink-0 text-ink/80" aria-hidden="true" />
            <div>
              <label htmlFor="settings-language" className="block text-sm font-bold">
                Language
              </label>
              <p className="text-xs text-ink/70">Preferred language for Manam messages.</p>
            </div>
          </div>
          <select
            id="settings-language"
            value={settings.language || "English"}
            onChange={(e) => onChange({ language: e.target.value })}
            aria-label="Language"
            className="rounded-xl border border-grey bg-cream px-3 py-2 text-sm font-semibold text-ink"
          >
            <option value="English">English</option>
            <option value="Tamil">Tamil</option>
          </select>
        </div>
      </div>
    </section>
  );
}
