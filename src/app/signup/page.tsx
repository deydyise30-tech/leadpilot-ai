import Link from "next/link";
import { signUp } from "@/app/auth/actions";

type SignupPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const params = await searchParams;
  return (
    <main className="lp-auth-page">
      <section className="lp-auth-card">
        <Link href="/" className="text-sm font-bold tracking-tight text-white no-underline">LeadPilot <span className="text-violet-300">AI</span></Link>
        <p className="lp-eyebrow mt-8">Get started</p>
        <h1 className="mt-2 text-2xl font-semibold">Create your account</h1>
        <p className="mt-2 text-sm text-slate-400">Set up your secure LeadPilot workspace.</p>
        {params.error && <p role="alert" className="lp-alert lp-alert-error mt-5">{params.error}</p>}
        <form action={signUp} className="mt-7 space-y-4">
          <label className="lp-label">Email
            <input name="email" type="email" autoComplete="email" required className="lp-input mt-2" />
          </label>
          <label className="lp-label">Password
            <input name="password" type="password" autoComplete="new-password" minLength={8} required className="lp-input mt-2" />
            <span className="mt-1 block text-xs font-normal text-slate-500">Use at least 8 characters.</span>
          </label>
          <button type="submit" className="lp-button lp-button-primary w-full">Create account</button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-400">Already have an account? <Link href="/login" className="lp-link">Sign in</Link></p>
      </section>
    </main>
  );
}