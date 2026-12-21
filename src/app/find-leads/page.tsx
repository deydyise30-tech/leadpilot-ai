import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AppSidebar from "@/components/app-sidebar";
import SearchForm from "./search-form";

export const metadata: Metadata = {
  title: "Find Leads",
  description: "Discover local businesses and save qualified prospects to your LeadPilot workspace.",
};

export default async function FindLeadsPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) redirect("/login");

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <AppSidebar active="find-leads" email={user.email} />

      <main className="mx-auto w-full min-w-0 max-w-6xl px-5 py-9 sm:px-8 sm:py-12">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Lead discovery</div>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Find your next leads.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">Search local businesses by category and location. Review their contact details, website, and Google rating, then save prospects to your workspace.</p>
          </div>
          <Link href="/" className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/5">← Back to overview</Link>
        </div>

        <div className="mt-8">
          <SearchForm />
        </div>

        <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.025] p-4 text-[11px] leading-5 text-slate-500">
          Business information is supplied by Google Maps Platform. Use and display of Places data must follow Google Maps Platform terms and attribution requirements.
        </div>
      </main>
    </div>
  );
}
