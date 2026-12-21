import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AppSidebar from "@/components/app-sidebar";
import ClientScript from "./client-script";
import { ArrowUpRight, ChevronDown, Gauge, SearchCheck, ShieldAlert, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Website Audits",
  description: "Review website performance, SEO improvements, technical errors, and client recommendations.",
};

type Finding = {
  id: string;
  title: string;
  description: string;
  displayValue: string | null;
  score?: number | null;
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
    issues?: Finding[];
    seoImprovements?: Finding[];
    errors?: Array<Omit<Finding, "score">>;
    opportunities?: Array<Omit<Finding, "score">>;
  } | null;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
};

function Score({ label, value }: { label: string; value: number | null }) {
  const tone = value === null ? "text-slate-500" : value >= 90 ? "text-emerald-300" : value >= 50 ? "text-amber-300" : "text-rose-300";
  return (
    <div className="lp-card-soft min-w-0 p-3 sm:p-4">
      <div className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</div>
      <div className={`mt-2 text-2xl font-bold tabular-nums sm:text-3xl ${tone}`}>{value ?? "—"}<span className="ml-1 text-xs font-medium text-slate-500">/100</span></div>
    </div>
  );
}

function FindingList({ title, items, tone = "default", empty }: {
  title: string;
  items: Array<{ id: string; title: string; description: string; displayValue: string | null }>;
  tone?: "default" | "warning" | "danger";
  empty: string;
}) {
  const accent = tone === "danger" ? "border-rose-400/20 bg-rose-400/[0.035]" : tone === "warning" ? "border-amber-400/20 bg-amber-400/[0.035]" : "border-white/[0.08] bg-white/[0.02]";
  const badge = tone === "danger" ? "text-rose-200" : tone === "warning" ? "text-amber-200" : "text-slate-200";
  return (
    <section>
      <h4 className="text-sm font-semibold text-white">{title}<span className="ml-2 text-xs font-medium text-slate-500">{items.length}</span></h4>
      {items.length ? (
        <ul className="mt-3 grid gap-3 xl:grid-cols-2">
          {items.map((item) => (
            <li key={item.id} className={`rounded-xl border p-4 ${accent}`}>
              <h5 className={`text-sm font-semibold leading-6 ${badge}`}>{item.title}</h5>
              {item.displayValue && <p className="mt-1 text-xs font-semibold text-amber-300">{item.displayValue}</p>}
              {item.description && <p className="mt-2 text-sm leading-6 text-slate-400">{item.description}</p>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 rounded-xl border border-dashed border-white/10 px-4 py-4 text-sm leading-6 text-slate-500">{empty}</p>
      )}
    </section>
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
    <div className="lp-shell lp-app-grid">
      <AppSidebar active="audits" email={user.email} />
      <main className="lp-main">
        <div className="lp-eyebrow">Website intelligence</div>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-3xl">
            <h1 className="lp-title">Website audit reports</h1>
            <p className="lp-subtitle">Open any report to explore its scores, SEO improvements, technical errors, and a practical conversation guide for the business owner.</p>
          </div>
          <Link href="/prospects" className="lp-button lp-button-primary"><Gauge size={16} /> Choose a prospect</Link>
        </div>

        {error && <div role="alert" className="lp-alert lp-alert-error mt-7">We couldn&apos;t load your audit history. Please refresh the page.</div>}

        {!error && audits.length === 0 && (
          <section className="lp-card mt-8 px-6 py-12 text-center sm:px-10">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-violet-400/10 text-violet-200"><Gauge size={22} /></span>
            <h2 className="mt-5 text-xl font-semibold text-white">No website audits yet</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-400">Open Prospects, choose a business with a website, and run its first mobile audit. Your report and recommendations will appear here.</p>
            <Link href="/prospects" className="lp-button lp-button-primary mt-6">Go to prospects</Link>
          </section>
        )}

        <div className="mt-8 grid gap-4">
          {audits.map((audit) => {
            const findings = audit.results?.issues ?? [];
            const seoItems = audit.results?.seoImprovements ?? findings.filter((item) => /seo|meta|crawl|index|canonical|robots|title|description|hreflang/i.test(item.id + " " + item.title));
            const errors = audit.results?.errors ?? findings.filter((item) => item.score === 0).map(({ id, title, description, displayValue }) => ({ id, title, description, displayValue }));
            const seoIds = new Set(seoItems.map((item) => item.id));
            const errorIds = new Set(errors.map((item) => item.id));
            const technicalIssues = findings.filter((item) => !seoIds.has(item.id) && !errorIds.has(item.id));
            const scriptPoints = [...seoItems, ...errors, ...technicalIssues].map((item) => item.title);
            const completed = audit.status === "completed";
            let host = audit.url;
            try { host = new URL(audit.url).hostname; } catch { /* Keep the stored URL visible. */ }

            return (
              <details key={audit.id} name="audit-reports" className="lp-card group overflow-hidden">
                <summary className="flex cursor-pointer list-none flex-col gap-4 p-4 outline-none transition hover:bg-white/[0.025] focus-visible:ring-2 focus-visible:ring-violet-300 sm:p-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6 [&::-webkit-details-marker]:hidden">
                  <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-sky-300/15 bg-sky-400/[0.08] text-sky-200"><Gauge size={19} /></span>
                    <div className="min-w-0">
                      <h2 className="break-all text-base font-semibold text-white sm:text-lg">{host}</h2>
                      <p className="mt-1 break-all text-xs text-slate-500">{audit.url}</p>
                      <p className="mt-2 text-xs text-slate-500">{new Date(audit.created_at).toLocaleString()} <span className="mx-1.5 text-slate-700">·</span> Mobile Lighthouse <span className="mx-1.5 text-slate-700">·</span> <span className={completed ? "text-emerald-300" : "text-rose-300"}>{audit.status}</span></p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4 lg:justify-end">
                    {completed ? (
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:min-w-[440px]">
                        {[["Performance", audit.performance_score], ["SEO", audit.seo_score], ["Accessibility", audit.accessibility_score], ["Best practices", audit.best_practices_score]].map(([label, value]) => (
                          <div key={String(label)} className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-2 text-center">
                            <div className="text-[10px] font-medium text-slate-500">{String(label)}</div>
                            <div className={`mt-1 text-lg font-bold tabular-nums ${typeof value !== "number" ? "text-slate-500" : value >= 90 ? "text-emerald-300" : value >= 50 ? "text-amber-300" : "text-rose-300"}`}>{value ?? "—"}</div>
                          </div>
                        ))}
                      </div>
                    ) : <span className="text-sm text-rose-300">{audit.error_message ?? "Audit did not complete"}</span>}
                    <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-violet-200"><span className="hidden sm:inline">Details</span><ChevronDown size={18} className="transition-transform group-open:rotate-180" /></span>
                  </div>
                </summary>

                <div className="border-t border-white/[0.08] px-4 py-5 sm:px-6 sm:py-6">
                  {completed ? (
                    <div className="space-y-7">
                      <section>
                        <div className="mb-3 flex items-center gap-2"><Sparkles size={16} className="text-violet-300" /><h3 className="text-sm font-semibold text-white">Audit score breakdown</h3></div>
                        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                          <Score label="Performance" value={audit.performance_score} />
                          <Score label="SEO" value={audit.seo_score} />
                          <Score label="Accessibility" value={audit.accessibility_score} />
                          <Score label="Best practices" value={audit.best_practices_score} />
                        </div>
                      </section>

                      {audit.results?.metrics && Object.keys(audit.results.metrics).length > 0 && (
                        <section>
                          <h3 className="text-sm font-semibold text-white">Core Web Vitals & mobile metrics</h3>
                          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                            {Object.entries(audit.results.metrics).map(([label, value]) => (
                              <div key={label} className="lp-card-soft p-3 sm:p-4"><div className="text-xs leading-5 text-slate-500">{label}</div><div className="mt-2 text-base font-semibold text-slate-100">{value}</div></div>
                            ))}
                          </div>
                        </section>
                      )}

                      <section className="space-y-5">
                        <div className="flex items-center gap-2"><SearchCheck size={17} className="text-emerald-300" /><h3 className="text-base font-semibold text-white">SEO improvements</h3></div>
                        <FindingList title="Search visibility opportunities" items={seoItems} tone="warning" empty="No SEO issues were flagged in this Lighthouse run. Keep monitoring page titles, descriptions, indexability, and structured content." />
                      </section>

                      <section className="space-y-5">
                        <div className="flex items-center gap-2"><ShieldAlert size={17} className="text-rose-300" /><h3 className="text-base font-semibold text-white">Errors & technical findings</h3></div>
                        <FindingList title="Critical failed checks" items={errors} tone="danger" empty="No critical failed checks were detected by this audit." />
                        <FindingList title="Other improvement opportunities" items={technicalIssues} empty="No additional audit findings were recorded." />
                      </section>

                      {audit.results?.opportunities && audit.results.opportunities.length > 0 && (
                        <FindingList title="Performance opportunities" items={audit.results.opportunities} tone="warning" empty="No additional performance opportunities." />
                      )}

                      <ClientScript url={audit.url} performance={audit.performance_score} seo={audit.seo_score} improvements={scriptPoints} />
                    </div>
                  ) : (
                    <p className="text-sm leading-6 text-rose-200">{audit.error_message ?? "This audit did not complete. Try running it again from the prospect."}</p>
                  )}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                    <p className="text-xs leading-5 text-slate-500">Lighthouse results are point-in-time lab measurements and can vary between runs.</p>
                    <a href={`https://pagespeed.web.dev/analysis?url=${encodeURIComponent(audit.url)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 hover:text-violet-200">Open full PageSpeed report <ArrowUpRight size={14} /></a>
                  </div>
                </div>
              </details>
            );
          })}
        </div>
        <p className="mt-8 text-xs leading-6 text-slate-500">Recommendations are generated from Google PageSpeed Insights and Lighthouse diagnostics. Verify findings against the live website before presenting them to a client.</p>
      </main>
    </div>
  );
}
