import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";

const navigation = [
  { label: "Overview", icon: "◫", href: "/", active: true },
  { label: "Find leads", icon: "⌕", href: "/find-leads", active: false },
  { label: "Website audits", icon: "◎", href: null, active: false },
  { label: "Prospects", icon: "♧", href: "/prospects", active: false },
];

const stats = [
  { label: "Leads discovered", value: "—", note: "Your lead pipeline starts here", icon: "⌕" },
  { label: "Websites audited", value: "—", note: "Your audit history will appear here", icon: "◎" },
  { label: "Qualified prospects", value: "—", note: "Ready-to-contact leads", icon: "✳" },
];

export default async function Home() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="flex flex-col border-b border-white/10 bg-[#0c1220]/80 px-5 py-5 lg:min-h-screen lg:border-b-0 lg:border-r">
        <Link href="/" className="flex items-center gap-3 px-2 no-underline">
          <span className="grid size-10 place-items-center rounded-xl bg-violet-500 text-lg font-black text-white shadow-lg shadow-violet-950/40">L</span>
          <span>
            <span className="block text-base font-bold tracking-tight text-white">LeadPilot <span className="text-violet-300">AI</span></span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Prospecting workspace</span>
          </span>
        </Link>

        <div className="mt-10 hidden text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 lg:block">Workspace</div>
        <nav aria-label="Main navigation" className="mt-3 flex gap-2 overflow-x-auto lg:flex-col">
          {navigation.map((item) => {
            const className = `flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${item.active ? "bg-violet-500/15 font-semibold text-violet-200 ring-1 ring-inset ring-violet-400/20" : item.href ? "text-slate-400 hover:bg-white/5 hover:text-white" : "cursor-not-allowed text-slate-600"}`;
            const content = (
              <>
                <span className="w-5 text-center text-lg">{item.icon}</span>
                {item.label}
                {item.label === "Find leads" && <span className="ml-auto rounded-md bg-violet-500/20 px-1.5 py-0.5 text-[9px] font-bold text-violet-200">NEW</span>}
                {!item.href && <span className="ml-auto text-[9px] uppercase tracking-wide">Soon</span>}
              </>
            );
            return item.href ? (
              <Link key={item.label} href={item.href} aria-current={item.active ? "page" : undefined} className={className}>{content}</Link>
            ) : (
              <span key={item.label} aria-disabled="true" className={className}>{content}</span>
            );
          })}
        </nav>

        <div className="mt-auto hidden rounded-2xl border border-white/10 bg-white/[0.03] p-4 lg:block">
          <div className="text-xs font-semibold text-white">Your workspace is ready</div>
          <p className="mt-2 text-xs leading-5 text-slate-400">We’re laying the foundation for a smarter way to find and qualify prospects.</p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-1/4 rounded-full bg-violet-400" />
          </div>
          <div className="mt-2 text-[10px] text-slate-500">Setup in progress</div>
        </div>

        <div className="mt-5 hidden items-center gap-3 border-t border-white/10 pt-5 lg:flex">
          <div className="grid size-9 place-items-center rounded-full bg-slate-700 text-xs font-bold text-slate-200">LP</div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-200">My workspace</div>
            <div className="max-w-[150px] truncate text-[10px] text-slate-500">{user.email}</div>
          </div>
          <form action={signOut} className="ml-auto">
            <button type="submit" className="text-[10px] font-semibold text-slate-400 hover:text-white">Sign out</button>
          </form>
        </div>
      </aside>

      <section className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-violet-300">WORKSPACE / OVERVIEW</div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Your next customer starts here.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">Discover businesses, uncover website opportunities, and build a pipeline of prospects worth contacting.</p>
          </div>
          <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
            ● Platform foundation
          </div>
        </header>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {stats.map((stat) => (
            <article key={stat.label} className="rounded-2xl border border-white/10 bg-[#111827]/80 p-5 shadow-xl shadow-black/10">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">{stat.label}</span>
                <span className="grid size-9 place-items-center rounded-xl bg-violet-500/10 text-lg text-violet-300">{stat.icon}</span>
              </div>
              <div className="mt-5 text-3xl font-semibold tracking-tight text-white">{stat.value}</div>
              <p className="mt-2 text-xs text-slate-500">{stat.note}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 grid gap-5 xl:grid-cols-[1.35fr_0.85fr]">
          <section className="rounded-2xl border border-white/10 bg-[#111827]/80 p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
              <span className="size-1.5 rounded-full bg-violet-400" /> Getting started
            </div>
            <h2 className="mt-4 text-xl font-semibold text-white">The LeadPilot workspace is taking shape.</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">This is the starting point for your new lead-generation platform. We’ll build each capability on a secure, scalable foundation.</p>
            <div className="mt-7 space-y-4">
              {[
                ["01", "Application and account foundation", "Complete — production deployment and Supabase sign-in"],
                ["02", "Business discovery", "In progress — Google Places search and saved leads"],
                ["03", "Prospect management", "Next — review and organize your saved leads"],
                ["04", "Website intelligence", "Planned — performance insights and audit reports"],
              ].map(([number, title, description], index) => (
                <div key={number} className="flex gap-4">
                  <span className={`grid size-8 shrink-0 place-items-center rounded-lg text-xs font-bold ${index === 0 ? "bg-violet-500/20 text-violet-200" : "bg-white/5 text-slate-500"}`}>{number}</span>
                  <div className="min-w-0 pb-4">
                    <div className="text-sm font-medium text-slate-200">{title}</div>
                    <div className="mt-1 text-xs leading-5 text-slate-500">{description}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/10 to-[#111827] p-6 sm:p-7">
            <div className="grid size-11 place-items-center rounded-xl bg-violet-400/15 text-xl text-violet-200">✦</div>
            <h2 className="mt-5 text-lg font-semibold text-white">Built for better prospecting.</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">One workspace to find businesses, understand their online presence, and prioritize the right opportunities.</p>
            <div className="mt-7 space-y-3">
              {["Business discovery", "Saved prospect lists", "Website performance audits", "Lead qualification"].map((feature) => (
                <div key={feature} className="flex items-center gap-3 text-sm text-slate-300">
                  <span className="grid size-5 place-items-center rounded-full bg-emerald-400/10 text-[10px] text-emerald-300">✓</span>
                  {feature}
                </div>
              ))}
            </div>
          </section>
        </div>

        <footer className="mt-10 flex flex-wrap justify-between gap-2 border-t border-white/10 pt-5 text-[11px] text-slate-600">
          <span>LeadPilot AI · New platform foundation</span>
          <span>Your prospecting workspace</span>
        </footer>
      </section>
    </main>
  );
}