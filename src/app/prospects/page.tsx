import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AuditButton from "@/app/audits/audit-button";

export const metadata: Metadata = {
  title: "Prospects",
  description: "Review your saved prospects and refresh their business details from Google Maps.",
};

type StoredLead = {
  id: string;
  business_name: string;
  source: string;
  status: string;
  created_at: string;
  metadata: { google_place_id?: string } | null;
};

type PlaceDetails = {
  displayName?: { text?: string };
  formattedAddress?: string;
  websiteUri?: string;
  nationalPhoneNumber?: string;
  googleMapsUri?: string;
};

async function getCurrentPlaceDetails(placeId: string, apiKey: string): Promise<PlaceDetails | null> {
  try {
    const response = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
      {
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask": "id,displayName,formattedAddress,websiteUri,nationalPhoneNumber,googleMapsUri",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      },
    );

    if (!response.ok) return null;
    return await response.json() as PlaceDetails;
  } catch {
    return null;
  }
}

export default async function ProspectsPage() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/login");

  const { data: leads, error } = await supabase
    .from("leads")
    .select("id,business_name,source,status,created_at,metadata")
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    console.error("Prospects query failed:", error.message);
  }

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  const savedLeads = (leads ?? []) as StoredLead[];
  const hydrated = await Promise.all(savedLeads.map(async (lead) => {
    const placeId = lead.source === "google_places" && typeof lead.metadata?.google_place_id === "string"
      ? lead.metadata.google_place_id
      : null;
    const details = placeId && apiKey ? await getCurrentPlaceDetails(placeId, apiKey) : null;

    return {
      lead,
      details,
      mapsUrl: details?.googleMapsUri ?? (placeId
        ? `https://www.google.com/maps/search/?api=1&query_place_id=${encodeURIComponent(placeId)}`
        : null),
    };
  }));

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
            <Link href="/audits" className="text-slate-400 transition hover:text-white">Website audits</Link>
            <span className="font-semibold text-violet-200">Prospects</span>
            <span className="hidden max-w-48 truncate text-slate-500 sm:inline">{user.email}</span>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-12">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Your pipeline</div>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Saved prospects.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
              Your saved businesses, with current details retrieved from Google Maps when you open this page.
            </p>
          </div>
          <Link href="/find-leads" className="rounded-xl bg-violet-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-400">＋ Find more leads</Link>
        </div>

        <div className="mt-7 flex items-center justify-between rounded-xl border border-white/10 bg-[#111827]/70 px-5 py-4">
          <div>
            <div className="text-xs text-slate-400">Saved prospects</div>
            <div className="mt-1 text-2xl font-semibold text-white">{savedLeads.length}</div>
          </div>
          <div className="text-right text-[11px] text-slate-500">Showing up to 20 most recent</div>
        </div>

        {error && (
          <div role="alert" className="mt-5 rounded-xl border border-rose-400/20 bg-rose-400/5 px-4 py-3 text-sm text-rose-200">
            We couldn’t load your prospects. Please refresh the page.
          </div>
        )}

        {!error && hydrated.length === 0 && (
          <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center">
            <h2 className="text-lg font-semibold text-white">Your prospect list is empty</h2>
            <p className="mt-2 text-sm text-slate-400">Search for businesses and save the ones you want to follow up with.</p>
            <Link href="/find-leads" className="mt-5 inline-flex rounded-xl bg-violet-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-400">Find leads</Link>
          </div>
        )}

        <div className="mt-5 grid gap-3">
          {hydrated.map(({ lead, details, mapsUrl }) => {
            const isGooglePlace = lead.source === "google_places";
            const name = isGooglePlace
              ? details?.displayName?.text ?? "Business details unavailable"
              : lead.business_name;
            return (
              <article key={lead.id} className="rounded-2xl border border-white/10 bg-[#111827]/75 p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <h2 className="font-semibold text-white">{name}</h2>
                    {details?.formattedAddress && <p className="mt-1 text-xs leading-5 text-slate-400">{details.formattedAddress}</p>}
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
                      {details?.nationalPhoneNumber && <span>☎ {details.nationalPhoneNumber}</span>}
                      {details?.websiteUri && <a href={details.websiteUri} target="_blank" rel="noreferrer" className="text-violet-300 hover:text-violet-200">Visit website ↗</a>}
                      {mapsUrl && <a href={mapsUrl} target="_blank" rel="noreferrer" className="text-violet-300 hover:text-violet-200">Google Maps ↗</a>}
                    </div>
                    {isGooglePlace && !details && (
                      <p className="mt-2 text-[11px] text-amber-300/80">Live Google Maps details could not be loaded. Your saved Place ID is still available.</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                    <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">{lead.status}</span>
                    <AuditButton leadId={lead.id} />
                    <span className="text-[10px] text-slate-500">{new Date(lead.created_at).toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" })}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.025] p-4 text-[11px] leading-5 text-slate-500">
          Business names and contact details are fetched live from Google Maps and are not stored in your database. LeadPilot stores the exempt Google Place ID so details can be retrieved when you view your prospects. <span translate="no">Google Maps</span>
        </div>
      </section>
    </main>
  );
}
