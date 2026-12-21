import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowUpRight,
  Gauge,
  Search,
  Sparkles,
  UsersRound,
  CheckCircle2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import AppSidebar from "@/components/app-sidebar";
import { APP_VERSION } from "@/lib/version";

const stats = [
  { label: "Leads discovered", value: "—", note: "Businesses found through search", icon: Search, tone: "violet" },
  { label: "Websites audited", value: "—", note: "Saved Lighthouse reports", icon: Gauge, tone: "blue" },
  { label: "Saved prospects", value: "—", note: "Businesses in your pipeline", icon: UsersRound, tone: "emerald" },
];

const milestones = [
  { title: "Account & workspace foundation", detail: "Secure sign-in and database foundation", done: true },
  { title: "Business discovery", detail: "Search local businesses with Google Places", done: true },
  { title: "Prospect management", detail: "Save and revisit promising businesses", done: true },
  { title: "Website intelligence", detail: "Mobile Lighthouse scores and recommendations", done: true },
];

export default async function Home() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const firstName = user.email?.split("@")[0] ?? "there";

  return (
    <div className="lp-shell min-h-screen lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <AppSidebar active="overview" email={user.email} />
      <main className="lp-main">
        <header className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0">
            <div className="lp-eyebrow">Workspace / Overview</div>
            <h1 className="lp-title">Good to see you, {firstName}.</h1>
            <p className="lp-subtitle">Your prospecting command center. Discover businesses, spot website opportunities, and build a stronger pipeline.</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.07] px-3 py-2 text-[11px] font-semibold text-emerald-300">
            <span className="size-1.5 rounded-full bg-emerald-400" /> All systems ready
          </div>
        </header>

        <section aria-label="Workspace metrics" className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;
            const iconTone = stat.tone === "violet" ? "bg-violet-400/10 text-violet-300" : stat.tone === "blue" ? "bg-sky-400/10 text-sky-300" : "bg-emerald-400/10 text-emerald-300";
            return (
              <article key={stat.label} className="lp-card p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-400">{stat.label}</span>
                  <span className={`grid size-10 place-items-center rounded-xl ${iconTone}`}><Icon size={19} strokeWidth={1.8} /></span>
                </div>
                <div className="mt-5 text-3xl font-bold tracking-tight text-white">{stat.value}</div>
                <p className="mt-1.5 text-[11px] text-slate-500">{stat.note}</p>
              </article>
            );
          })}
        </section>

        <section className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
          <div className="lp-card p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="lp-eyebrow">Platform progress</div>
                <h2 className="mt-2 text-lg font-bold tracking-tight text-white">Your workspace foundation</h2>
              </div>
              <span className="rounded-full border border-emerald-400/15 bg-emerald-400/[0.07] px-3 py-1.5 text-[10px] font-bold text-emerald-300">4 of 4 core tools</span>
            </div>
            <div className="mt-6 space-y-1">
              {milestones.map((item) => (
                <div key={item.title} className="flex gap-3 rounded-xl px-2 py-3 transition hover:bg-white/[0.025]">
                  <div className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border border-emerald-400/15 bg-emerald-400/[0.07] text-emerald-300">
                    <CheckCircle2 size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold text-slate-200">{item.title}</div>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500">{item.detail}</p>
                  </div>
                  <span className="pt-1 text-[10px] font-semibold text-emerald-300">Ready</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[1.15rem] border border-violet-300/15 bg-gradient-to-br from-[#29245a] via-[#1a2040] to-[#111c2e] p-6 sm:p-7">
            <div className="absolute -right-12 -top-12 size-44 rounded-full border border-violet-200/10 bg-violet-300/[0.04]" />
            <div className="relative">
              <span className="grid size-11 place-items-center rounded-xl border border-violet-200/15 bg-violet-200/10 text-violet-200"><Sparkles size={20} /></span>
              <div className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-violet-200/80">LeadPilot toolkit</div>
              <h2 className="mt-2 text-xl font-bold leading-snug tracking-tight text-white">Turn local search into your next opportunity.</h2>
              <p className="mt-2 text-xs leading-6 text-indigo-100/65">Everything starts with finding the right business. Save prospects, then audit their websites to uncover where they can improve.</p>
              <div className="mt-6 grid gap-2">
                <Link href="/find-leads" className="lp-button lp-button-primary w-full justify-between">Find new businesses <ArrowUpRight size={15} /></Link>
                <Link href="/prospects" className="lp-button lp-button-secondary w-full justify-between border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]">Open prospect pipeline <ArrowUpRight size={15} /></Link>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-4 md:grid-cols-2">
          <Link href="/audits" className="lp-card group flex items-center gap-4 p-5 transition hover:border-violet-300/25">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sky-400/10 text-sky-300"><Gauge size={20} /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-white">Website audit reports</span><span className="mt-1 block text-[11px] text-slate-500">Review performance, SEO, accessibility, and best practices.</span></span>
            <ArrowUpRight size={17} className="text-slate-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-300" />
          </Link>
          <Link href="/prospects" className="lp-card group flex items-center gap-4 p-5 transition hover:border-violet-300/25">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300"><UsersRound size={20} /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-white">Your saved prospects</span><span className="mt-1 block text-[11px] text-slate-500">Revisit business details and launch a website audit.</span></span>
            <ArrowUpRight size={17} className="text-slate-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-300" />
          </Link>
        </section>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-5">
          <span className="text-[11px] text-slate-600">LeadPilot AI · Prospecting workspace</span>
          <span className="lp-version">Version {APP_VERSION} · Release channel</span>
        </footer>
      </main>
    </div>
  );
}