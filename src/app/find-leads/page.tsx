import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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
    <div className="lp-shell min-h-screen lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <AppSidebar active="find-leads" email={user.email} />

      <main className="lp-main">
        <div className="lp-eyebrow">Lead discovery</div>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="lp-title">Find your next leads.</h1>
            <p className="lp-subtitle">Search local businesses by category and location. Review their contact details, website, and Google rating, then save prospects to your workspace.</p>
          </div>
          <Link href="/" className="lp-button lp-button-secondary"><ArrowLeft size={14} /> Back to overview</Link>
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
