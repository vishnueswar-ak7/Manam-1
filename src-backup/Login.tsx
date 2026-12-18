import { useState, type FormEvent } from "react";
import { Globe, Languages, SquareCheck } from "lucide-react";

const input =
  "mt-1.5 w-full rounded-lg border border-grey bg-white/40 px-3 py-2.5 text-sm font-normal placeholder:text-ink/55";

function Brand({ icon }: { icon: string }) {
  return (
    <div className="flex items-center gap-3">
      <img src={icon} alt="" className="size-9 rounded-lg" />
      <span className="font-bold">Manam</span>
    </div>
  );
}

export default function Login({ onLogin }: { onLogin: (remember: boolean) => void }) {
  const [remember, setRemember] = useState(false);
  const [message, setMessage] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault(); // the form checks that email and password are filled in
    onLogin(remember);
  };

  return (
    <div className="grid min-h-screen place-items-center p-3 sm:p-6">
      <div className="w-full max-w-4xl overflow-hidden rounded-3xl border border-taupe bg-white/45 shadow-soft">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-taupe px-6 py-4">
          <Brand icon="/icon-green.png" />
          <div className="flex gap-4 text-sm">
            <button type="button" onClick={() => setMessage("Support is coming soon.")} className="flex items-center gap-1.5">
              <Globe size={15} aria-hidden /> Support
            </button>
            <span className="flex items-center gap-1.5">
              <Languages size={15} aria-hidden /> Language: English
            </span>
          </div>
        </header>

        <main className="grid gap-6 p-4 sm:p-6 md:grid-cols-2">
          <section className="flex flex-col rounded-2xl bg-[#b4c6ba] p-6">
            <Brand icon="/icon-cream.png" />
            <h2 className="mt-6 text-2xl font-bold leading-tight tracking-tight">
              Need a laugh? Or just need to vent? We're here.
            </h2>
            <p className="mt-3 text-sm">No judgment, just real talk and relatable memes.</p>
            <img src="/hero.png" alt="Two friends laughing at a phone" className="my-4 w-full" />
            <p className="mt-auto flex w-fit items-center gap-2 rounded-lg bg-white/45 px-3 py-2 text-xs">
              <SquareCheck size={14} aria-hidden /> 150+ new relatable memes waiting
            </p>
          </section>

          <form onSubmit={submit} className="flex flex-col justify-center gap-4 px-2 sm:px-6">
            <div className="text-center">
              <img src="/icon-blue.png" alt="" className="mx-auto mb-3 size-12 rounded-xl" />
              <h1 className="text-2xl font-bold tracking-tight">Hey, welcome back!</h1>
              <p className="text-sm text-ink/75">Let's get talking</p>
            </div>

            <button type="button" onClick={() => setMessage("Google sign-in needs the backend. Coming soon.")} className="rounded-lg border border-grey py-2.5 text-sm font-semibold transition hover:bg-white/70">
              Continue with Google
            </button>

            <div className="flex items-center gap-3 text-xs text-ink/70">
              <span className="h-px flex-1 bg-grey" /> or login with email <span className="h-px flex-1 bg-grey" />
            </div>

            <label className="text-sm font-semibold">
              Email
              <input type="email" required autoComplete="email" placeholder="enter your email (e.g. buddy@manam.ai)" className={input} />
            </label>
            <label className="text-sm font-semibold">
              Password
              <input type="password" required minLength={8} autoComplete="current-password" placeholder="•••••••••" className={input} />
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 accent-ink" />
              Remember me
            </label>

            <button type="submit" className="btn-primary rounded-lg">Login</button>

            <p className="text-center text-sm">
              New to Manam?{" "}
              <button type="button" onClick={() => setMessage("Sign up is coming soon.")} className="font-semibold underline">
                Create an account
              </button>
            </p>
            <p aria-live="polite" className="min-h-5 text-center text-sm text-ink/75">{message}</p>
          </form>
        </main>
      </div>
    </div>
  );
}
