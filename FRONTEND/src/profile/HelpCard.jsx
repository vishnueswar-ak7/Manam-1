import { HeartHandshake, Phone } from "lucide-react";

// Edit this constant to add your college counsellor's real contact info.
const COLLEGE_COUNSELLOR_CONTACT =
  "College Counsellor: Add your campus room number, email, or phone here";

export default function HelpCard() {
  return (
    <section className="card bg-sage">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ivory shadow-soft">
          <HeartHandshake size={19} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 space-y-2">
          <h2 className="text-lg font-bold tracking-tight">Need Support?</h2>
          <p className="text-sm leading-relaxed text-ink/85">
            Manam is here as a gentle companion, not a substitute for professional care. If you
            feel overwhelmed or unsafe, please reach out right away.
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href="tel:14416"
              aria-label="Call Tele-MANAS helpline 14416"
              className="btn-primary px-4 py-2 text-xs sm:text-sm"
            >
              <Phone size={14} aria-hidden="true" />
              Tele-MANAS: 14416
            </a>
            <a
              href="tel:112"
              aria-label="Call emergency services 112"
              className="btn-soft bg-ivory px-4 py-2 text-xs sm:text-sm"
            >
              <Phone size={14} aria-hidden="true" />
              Emergency: 112
            </a>
          </div>

          <p className="rounded-2xl bg-ivory/80 px-4 py-2.5 text-xs font-medium text-ink/85 sm:text-sm">
            {COLLEGE_COUNSELLOR_CONTACT}
          </p>
        </div>
      </div>
    </section>
  );
}
