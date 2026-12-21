import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AppSidebar from "@/components/app-sidebar";
import AuditButton from "@/app/audits/audit-button";
import ProspectControls from "./prospect-controls";
import { Globe2, MapPinned, Phone, Plus } from "lucide-react";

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

function dateKey(value: string) {
  const date = new Date(value);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function dateHeading(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const today = new Date();
  const todayKey = dateKey(today.toISOString());
  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayKey = dateKey(yesterday.toISOString());
  if (key === todayKey) return "Today";
  if (key === yesterdayKey) return "Yesterday";
  return new Intl.DateTimeFormat("en", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(date);
}

export default async function ProspectsPage() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/login");

  const { data: leads, error } = await supabase
    .from("leads")
    .select("id,business_name,source,status,created_at,metadata")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) console.error("Prospects query failed:", error.message);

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

  const groups = new Map<string, typeof hydrated>();
  for (const item of hydrated) {
    const key = dateKey(item.lead.created_at);
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }

  return (
    <div className="lp-shell lp-app-grid">
      <AppSidebar active="prospects" email={user.email} />
      <main className="lp-main">
        <div className="lp-eyebrow">Your pipeline</div>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="lp-title">Saved prospects</h1>
            <p className="lp-subtitle">Organize your business opportunities, track follow-up progress, and remove leads that are not a fit.</p>
          </div>
          <Link href="/find-leads" className="lp-button lp-button-primary"><Plus size={15} /> Find more leads</Link>
        </div>

        <div className="lp-card mt-7 flex items-center justify-between gap-4 px-5 py-4">
          <div>
            <div className="text-xs text-slate-400">Saved prospects</div>
            <div className="mt-1 text-2xl font-semibold tabular-nums text-white">{savedLeads.length}</div>
          </div>
          <div className="text-right text-xs text-slate-500">Showing up to 100 most recent</div>
        </div>

        {error && <div role="alert" className="lp-alert lp-alert-error mt-5">We couldn’t load your prospects. Please refresh the page.</div>}

        {!error && hydrated.length === 0 && (
          <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center">
            <h2 className="text-lg font-semibold text-white">Your prospect list is empty</h2>
            <p className="mt-2 text-sm text-slate-400">Search for businesses and save the ones you want to follow up with.</p>
            <Link href="/find-leads" className="lp-button lp-button-primary mt-5">Find leads</Link>
          </div>
        )}

        <div className="mt-8 space-y-8">
          {[...groups.entries()].map(([key, items]) => (
            <section key={key} aria-labelledby={`prospects-${key}`}>
              <div className="mb-4 flex items-center gap-3">
                <h2 id={`prospects-${key}`} className="text-sm font-bold tracking-wide text-slate-200">{dateHeading(key)}</h2>
                <span className="rounded-full border border-white/10 bg-white/[0.035] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-500">{items.length}</span>
                <span className="h-px flex-1 bg-white/[0.07]" />
              </div>
              <div className="grid gap-3">
                {items.map(({ lead, details, mapsUrl }) => {
                  const isGooglePlace = lead.source === "google_places";
                  const name = isGooglePlace ? details?.displayName?.text ?? "Business details unavailable" : lead.business_name;
                  return (
                    <article key={lead.id} className="lp-card p-4 sm:p-5">
                      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base font-semibold text-white sm:text-lg">{name}</h3>
                          {details?.formattedAddress && <p className="mt-1 text-xs leading-5 text-slate-400">{details.formattedAddress}</p>}
                          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
                            {details?.nationalPhoneNumber && <span className="inline-flex items-center gap-1.5"><Phone size={13} />{details.nationalPhoneNumber}</span>}
                            {details?.websiteUri && <a href={details.websiteUri} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-violet-300 hover:text-violet-200"><Globe2 size={13} />Visit website</a>}
                            {mapsUrl && <a href={mapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-violet-300 hover:text-violet-200"><MapPinned size={13} />Google Maps</a>}
                          </div>
                          {isGooglePlace && !details && <p className="mt-2 text-[11px] text-amber-300/80">Live Google Maps details could not be loaded. Your saved Place ID is still available.</p>}
                        </div>
                        <div className="flex flex-col gap-3 border-t border-white/[0.07] pt-3 xl:min-w-[330px] xl:border-l xl:border-t-0 xl:pl-4 xl:pt-0">
                          <ProspectControls leadId={lead.id} initialStatus={lead.status} />
                          <div className="flex justify-end"><AuditButton leadId={lead.id} /></div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.025] p-4 text-xs leading-6 text-slate-500">
          Business names and contact details are fetched live from Google Maps and are not stored in your database. LeadPilot stores the exempt Google Place ID so details can be retrieved when you view your prospects. <span translate="no">Google Maps</span>
        </div>
      </main>
    </div>
  );
}
