import Link from "next/link";
import { signIn } from "@/app/auth/actions";

type LoginPageProps = {
  searchParams: Promise<{ error?: string; message?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080d18] px-5 py-12 text-white">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111827] p-7 shadow-2xl sm:p-9">
        <Link href="/" className="text-sm font-bold tracking-tight text-white">LeadPilot <span className="text-violet-300">AI</span></Link>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Welcome back</p>
        <h1 className="mt-2 text-2xl font-semibold">Sign in to your workspace</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">Access your leads, website audits, and team workspace.</p>

        {params.error && <p role="alert" className="mt-5 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{params.error}</p>}
        {params.message && <p role="status" className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">{params.message}</p>}

        <form action={signIn} className="mt-7 space-y-4">
          <label className="block text-sm text-slate-300">Email
            <input name="email" type="email" autoComplete="email" required className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1220] px-4 py-3 text-white outline-none transition focus:border-violet-400" />
          </label>
          <label className="block text-sm text-slate-300">Password
            <input name="password" type="password" autoComplete="current-password" required className="mt-2 w-full rounded-xl border border-white/10 bg-[#0b1220] px-4 py-3 text-white outline-none transition focus:border-violet-400" />
          </label>
          <button type="submit" className="w-full rounded-xl bg-violet-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-400">Sign in</button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">New to LeadPilot? <Link href="/signup" className="font-semibold text-violet-300 hover:text-violet-200">Create an account</Link></p>
      </section>
    </main>
  );
}
