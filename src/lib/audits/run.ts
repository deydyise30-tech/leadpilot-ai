import "server-only";

import { createClient } from "@/lib/supabase/server";

type LighthouseAudit = {
  id?: string;
  title?: string;
  description?: string;
  displayValue?: string;
  score?: number | null;
  scoreDisplayMode?: string;
  details?: { type?: string };
};

type PageSpeedResponse = {
  error?: { message?: string };
  lighthouseResult?: {
    finalUrl?: string;
    categories?: Record<string, { score?: number | null; auditRefs?: Array<{ id: string }> }>;
    audits?: Record<string, LighthouseAudit>;
  };
};

type AuditSummary = {
  strategy: "mobile";
  fetchedAt: string;
  finalUrl: string;
  metrics: Record<string, string>;
  issues: Array<{ id: string; title: string; description: string; displayValue: string | null; score: number | null }>;
  seoImprovements: Array<{ id: string; title: string; description: string; displayValue: string | null; score: number | null }>;
  errors: Array<{ id: string; title: string; description: string; displayValue: string | null }>;
  opportunities: Array<{ id: string; title: string; description: string; displayValue: string | null }>;
};

function safePublicWebsite(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const url = new URL(value.startsWith("http://") || value.startsWith("https://") ? value : `https://${value}`);
    const host = url.hostname.toLowerCase();
    if (!["http:", "https:"].includes(url.protocol)) return null;
    if (url.username || url.password || !host.includes(".")) return null;
    if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) return null;
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.includes(":")) return null;
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}

async function getLivePlaceWebsite(placeId: string, apiKey: string): Promise<string | null> {
  const response = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
    headers: {
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "id,websiteUri",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) return null;
  const place = await response.json() as { websiteUri?: string };
  return safePublicWebsite(place.websiteUri);
}

function scoreValue(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.min(100, Math.round(value * 100)))
    : null;
}

export async function runWebsiteAuditForLead(leadId: string): Promise<{ ok: boolean; message: string; auditId?: string }> {
  if (typeof leadId !== "string" || !/^[0-9a-f-]{36}$/i.test(leadId)) {
    return { ok: false, message: "That prospect could not be identified. Refresh and try again." };
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { ok: false, message: "Your session has expired. Sign in again to run an audit." };
  }

  const { data: lead, error: leadError } = await supabase
    .from("leads")
    .select("id,workspace_id,website,source,metadata")
    .eq("id", leadId)
    .maybeSingle();

  if (leadError || !lead) {
    console.error("Website audit lead lookup failed:", leadError?.message);
    return { ok: false, message: "We couldn't find that prospect in your workspace." };
  }

  let website = safePublicWebsite(lead.website);
  if (lead.source === "google_places") {
    const placeId = typeof lead.metadata?.google_place_id === "string"
      ? lead.metadata.google_place_id
      : null;
    const placesKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!placeId || !placesKey) {
      return { ok: false, message: "Live website details are unavailable. Check the Google Places configuration." };
    }
    try {
      website = await getLivePlaceWebsite(placeId, placesKey);
    } catch (error) {
      console.error("Google Place website lookup failed:", error);
      return { ok: false, message: "We couldn't retrieve this business's website from Google Maps." };
    }
  }

  if (!website) {
    return { ok: false, message: "This prospect doesn't have a valid public website to audit." };
  }

  const endpoint = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
  endpoint.searchParams.set("url", website);
  endpoint.searchParams.set("strategy", "mobile");
  endpoint.searchParams.set("locale", "en");
  for (const category of ["performance", "accessibility", "best-practices", "seo"]) {
    endpoint.searchParams.append("category", category);
  }
  if (process.env.PAGESPEED_API_KEY) {
    endpoint.searchParams.set("key", process.env.PAGESPEED_API_KEY);
  }

  let payload: PageSpeedResponse;
  try {
    const response = await fetch(endpoint, {
      cache: "no-store",
      signal: AbortSignal.timeout(50000),
    });
    payload = await response.json() as PageSpeedResponse;
    if (!response.ok || !payload.lighthouseResult) {
      console.error("PageSpeed Insights request failed:", response.status, payload.error?.message);
      return {
        ok: false,
        message: response.status === 429
          ? "Google PageSpeed is temporarily rate-limited. Please try again in a few minutes."
          : "Google PageSpeed couldn't complete this audit. Check that the website is publicly accessible and try again.",
      };
    }
  } catch (error) {
    console.error("PageSpeed Insights request error:", error);
    return { ok: false, message: "The website audit timed out or couldn't reach Google PageSpeed. Please try again." };
  }

  const lighthouse = payload.lighthouseResult;
  const categories = lighthouse.categories ?? {};
  const audits = lighthouse.audits ?? {};
  const metrics: Record<string, string> = {};
  for (const [id, label] of [
    ["first-contentful-paint", "First Contentful Paint"],
    ["largest-contentful-paint", "Largest Contentful Paint"],
    ["speed-index", "Speed Index"],
    ["total-blocking-time", "Total Blocking Time"],
    ["cumulative-layout-shift", "Cumulative Layout Shift"],
  ]) {
    const value = audits[id]?.displayValue;
    if (value) metrics[label] = value;
  }

  const issues = Object.entries(audits)
    .filter(([id, audit]) => id !== "is-on-https" && typeof audit.score === "number" && audit.score < 0.9 && audit.title)
    .slice(0, 12)
    .map(([id, audit]) => ({
      id,
      title: audit.title ?? id,
      description: (audit.description ?? "").slice(0, 700),
      displayValue: audit.displayValue ?? null,
      score: audit.score ?? null,
    }));

  const seoAuditIds = new Set((categories.seo?.auditRefs ?? []).map((ref) => ref.id));
  const seoImprovements = [...seoAuditIds]
    .map((id) => ({ id, audit: audits[id] }))
    .filter(({ audit }) => audit && typeof audit.score === "number" && audit.score < 0.9 && audit.title)
    .slice(0, 10)
    .map(({ id, audit }) => ({
      id,
      title: audit.title ?? id,
      description: (audit.description ?? "").slice(0, 700),
      displayValue: audit.displayValue ?? null,
      score: audit.score ?? null,
    }));

  const errors = Object.entries(audits)
    .filter(([, audit]) => audit.score === 0 && (audit.scoreDisplayMode === "binary" || audit.scoreDisplayMode === "numeric") && audit.title)
    .slice(0, 10)
    .map(([id, audit]) => ({
      id,
      title: audit.title ?? id,
      description: (audit.description ?? "").slice(0, 700),
      displayValue: audit.displayValue ?? null,
    }));

  const opportunities = Object.entries(audits)
    .filter(([, audit]) => audit.details?.type === "opportunity" && typeof audit.score === "number" && audit.score < 1 && audit.title)
    .slice(0, 8)
    .map(([id, audit]) => ({
      id,
      title: audit.title ?? id,
      description: (audit.description ?? "").slice(0, 700),
      displayValue: audit.displayValue ?? null,
    }));

  const summary: AuditSummary = {
    strategy: "mobile",
    fetchedAt: new Date().toISOString(),
    finalUrl: lighthouse.finalUrl ?? website,
    metrics,
    issues,
    seoImprovements,
    errors,
    opportunities,
  };

  const { data: savedAudit, error: saveError } = await supabase
    .from("website_audits")
    .insert({
      workspace_id: lead.workspace_id,
      url: summary.finalUrl,
      status: "completed",
      performance_score: scoreValue(categories.performance?.score),
      seo_score: scoreValue(categories.seo?.score),
      accessibility_score: scoreValue(categories.accessibility?.score),
      best_practices_score: scoreValue(categories["best-practices"]?.score),
      results: summary,
      created_by: user.id,
      completed_at: summary.fetchedAt,
    })
    .select("id")
    .single();

  if (saveError || !savedAudit) {
    console.error("Website audit save failed:", saveError?.message);
    return { ok: false, message: "The audit completed, but we couldn't save its report. Please try again." };
  }

  return { ok: true, message: "Website audit completed and saved.", auditId: savedAudit.id };
}
