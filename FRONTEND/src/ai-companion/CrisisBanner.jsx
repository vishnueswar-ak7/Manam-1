import { HeartHandshake, Phone } from "lucide-react";

export default function CrisisBanner() {
  return (
    <aside
      role="alert"
      aria-label="Crisis support helplines"
      className="rounded-2xl border border-ink/20 bg-taupe p-4 text-ink shadow-soft"
    >
      <div className="flex items-start gap-3">
        <div
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-ivory text-ink shadow-soft"
        >
          <HeartHandshake size={18} />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <h2 className="text-sm font-bold">You don&apos;t have to face this alone</h2>
          <p className="text-xs leading-relaxed text-ink/85 sm:text-sm">
            If things feel overwhelming right now, please reach out to trained support right away.
            These services in India are confidential and ready to listen:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href="tel:14416"
              className="btn-primary px-4 py-2 text-xs sm:text-sm"
              aria-label="Call Tele-MANAS helpline 14416"
            >
              <Phone size={14} aria-hidden="true" />
              Tele-MANAS: 14416
            </a>
            <a
              href="tel:112"
              className="btn-soft bg-ivory px-4 py-2 text-xs sm:text-sm"
              aria-label="Call emergency services 112"
            >
              <Phone size={14} aria-hidden="true" />
              Emergency: 112
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
