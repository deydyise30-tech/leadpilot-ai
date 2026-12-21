import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Website Audits",
  description: "Review mobile website performance, SEO, accessibility, and best-practice audits.",
};

type AuditRecord = {
  id: string;
  url: string;
  status: string;
  performance_score: number | null;
  seo_score: number | null;
  accessibility_score: number | null;
  best_practices_score: number | null;
  results: {
    strategy?: string;
    metrics?: Record<string, string>;
    issues?: Array<{ id: string; title: string; description: string; displayValue: string | null; score: number | null }>;
    opportunities?: Array<{ id: string; title: string; description: string; displayValue: string | null }>;
  } | null;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
};

function Score({ label, value }: { label: string; value: number | null }) {
  const tone = value === null ? "text-slate-500" : value >= 90 ? "text-emerald-300" : value >= 50 ? "text-amber-300" : "text-rose-300";
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3">
      <div className="text-[10px] text-slate-500">{label}</div>
      <div className={`mt-1 text-2xl font-semibold ${tone}`}>{value ?? "—"}</div>
    </div>
  );
}

export default async function AuditsPage() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/login");

  const { data, error } = await supabase
    .from("website_audits")
    .select("id,url,status,performance_score,seo_score,accessibility_score,best_practices_score,results,error_message,created_at,completed_at")
    .order("created_at", { ascending: false })
    .limit(30);
  const audits = (data ?? []) as AuditRecord[];

  return (
    <main className="min-h-screen">
      <header className="border-b border-white/10 bg-[#0c1220]/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="flex items-center gap-3 no-underline">
            <span className="grid size-9 place-items-center rounded-xl bg-violet-500 text-base font-black text-white">L</span>
            <span className="text-sm font-bold text-white">LeadPilot <span className="text-violet-300">AI</span></span>
          </Link>
          <nav className="flex items-center gap-4 text-xs">
            <Link href="/" className="text-slate-400 transition hover:text-white">Overview</Link>
            <Link href="/find-leads" className="text-slate-400 transition hover:text-white">Find leads</Link>
            <Link href="/prospects" className="text-slate-400 transition hover:text-white">Prospects</Link>
            <span className="font-semibold text-violet-200">Website audits</span>
            <span className="hidden max-w-48 truncate text-slate-500 sm:inline">{user.email}</span>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-12">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Website intelligence</div>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Website audit reports.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
              Mobile Lighthouse audits for performance, SEO, accessibility, and best practices. Start an audit from any saved prospect.
            </p>
          </div>
          <Link href="/prospects" className="rounded-xl bg-violet-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-400">Choose a prospect</Link>
        </div>

        {error && (
          <div role="alert" className="mt-6 rounded-xl border border-rose-400/20 bg-rose-400/5 px-4 py-3 text-sm text-rose-200">
            We couldn&apos;t load your audit history. Please refresh the page.
          </div>
        )}

        {!error && audits.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center">
            <h2 className="text-lg font-semibold text-white">No website audits yet</h2>
            <p className="mt-2 text-sm text-slate-400">Open Prospects, choose a business with a website, and run its first audit.</p>
            <Link href="/prospects" className="mt-5 inline-flex rounded-xl bg-violet-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-400">Go to prospects</Link>
          </div>
        )}

        <div className="mt-6 grid gap-4">
          {audits.map((audit) => (
            <article key={audit.id} className="rounded-2xl border border-white/10 bg-[#111827]/75 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="break-all text-sm font-semibold text-white">{audit.url}</h2>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {new Date(audit.created_at).toLocaleString()} · Mobile Lighthouse · {audit.status}
                  </p>
                </div>
                <a href={`https://pagespeed.web.dev/analysis?url=${encodeURIComponent(audit.url)}`} target="_blank" rel="noreferrer" className="text-xs text-violet-300 hover:text-violet-200">Open PageSpeed ↗</a>
              </div>

              {audit.status === "completed" ? (
                <>
                  <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <Score label="Performance" value={audit.performance_score} />
                    <Score label="SEO" value={audit.seo_score} />
                    <Score label="Accessibility" value={audit.accessibility_score} />
                    <Score label="Best practices" value={audit.best_practices_score} />
                  </div>
                  {audit.results?.metrics && Object.keys(audit.results.metrics).length > 0 && (
                    <div className="mt-5">
                      <h3 className="text-xs font-semibold text-slate-300">Key mobile metrics</h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {Object.entries(audit.results.metrics).map(([label, value]) => (
                          <div key={label} className="rounded-lg border border-white/10 px-3 py-2">
                            <div className="text-[10px] text-slate-500">{label}</div>
                            <div className="mt-1 text-xs font-medium text-slate-200">{value}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {audit.results?.issues && audit.results.issues.length > 0 && (
                    <div className="mt-5">
                      <h3 className="text-xs font-semibold text-slate-300">Opportunities to improve</h3>
                      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                        {audit.results.issues.slice(0, 8).map((issue) => (
                          <li key={issue.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                            <div className="text-xs font-medium text-slate-200">{issue.title}</div>
                            {issue.displayValue && <div className="mt-1 text-[11px] text-amber-300">{issue.displayValue}</div>}
                            {issue.description && <p className="mt-1 text-[10px] leading-4 text-slate-500">{issue.description}</p>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {audit.results?.opportunities && audit.results.opportunities.length > 0 && (
                    <div className="mt-5">
                      <h3 className="text-xs font-semibold text-slate-300">Performance opportunities</h3>
                      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                        {audit.results.opportunities.slice(0, 5).map((item) => (
                          <li key={item.id} className="rounded-xl border border-amber-400/15 bg-amber-400/[0.03] p-3">
                            <div className="text-xs font-medium text-slate-200">{item.title}</div>
                            {item.displayValue && <div className="mt-1 text-[11px] text-amber-300">{item.displayValue}</div>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              ) : (
                <p className="mt-4 text-xs text-rose-300">{audit.error_message ?? "This audit did not complete."}</p>
              )}
            </article>
          ))}
        </div>
        <p className="mt-8 text-[11px] leading-5 text-slate-500">
          Scores and recommendations are generated by Google PageSpeed Insights and Lighthouse. Results are point-in-time lab measurements and may vary between runs.
        </p>
      </section>
    </main>
  );
}
