import Link from "next/link";
import { signIn } from "@/app/auth/actions";

type LoginPageProps = {
  searchParams: Promise<{ error?: string; message?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  return (
    <main className="lp-auth-page">
      <section className="lp-auth-card">
        <Link href="/" className="text-sm font-bold tracking-tight text-white no-underline">LeadPilot <span className="text-violet-300">AI</span></Link>
        <p className="lp-eyebrow mt-8">Welcome back</p>
        <h1 className="mt-2 text-2xl font-semibold">Sign in to your workspace</h1>
        <p className="mt-2 text-sm text-slate-400">Access your leads, website audits, and team workspace.</p>
        {params.error && <p role="alert" className="lp-alert lp-alert-error mt-5">{params.error}</p>}
        {params.message && <p role="status" className="lp-alert lp-alert-success mt-5">{params.message}</p>}
        <form action={signIn} className="mt-7 space-y-4">
          <label className="lp-label">Email
            <input name="email" type="email" autoComplete="email" required className="lp-input mt-2" />
          </label>
          <label className="lp-label">Password
            <input name="password" type="password" autoComplete="current-password" required className="lp-input mt-2" />
          </label>
          <button type="submit" className="lp-button lp-button-primary w-full">Sign in</button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-400">New to LeadPilot? <Link href="/signup" className="lp-link">Create an account</Link></p>
      </section>
    </main>
  );
}