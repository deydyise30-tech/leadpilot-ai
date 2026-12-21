"use server";

import { createClient } from "@/lib/supabase/server";
import type { PlaceResult, SearchState } from "./types";

type GooglePlace = {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  websiteUri?: string;
  nationalPhoneNumber?: string;
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
};

function textValue(value: FormDataEntryValue | null, maxLength: number) {
  return String(value ?? "").trim().slice(0, maxLength);
}

function safeHttpUrl(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export async function searchPlaces(
  _previousState: SearchState,
  formData: FormData,
): Promise<SearchState> {
  const category = textValue(formData.get("category"), 100);
  const location = textValue(formData.get("location"), 120);

  if (category.length < 2 || location.length < 2) {
    return { places: [], error: "Enter a business type and a location to search.", query: "" };
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { places: [], error: "Your session has expired. Sign in again to search for leads.", query: "" };
  }

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return {
      places: [],
      error: "Google Places is not configured yet. Add GOOGLE_MAPS_API_KEY to the Vercel project environment variables.",
      query: `${category} in ${location}`,
    };
  }

  const query = `${category} in ${location}`;

  try {
    const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": [
          "places.id",
          "places.displayName",
          "places.formattedAddress",
          "places.websiteUri",
          "places.nationalPhoneNumber",
          "places.rating",
          "places.userRatingCount",
          "places.googleMapsUri",
        ].join(","),
      },
      body: JSON.stringify({
        textQuery: query,
        pageSize: 20,
        languageCode: "en",
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      console.error("Google Places request failed:", response.status);
      return {
        places: [],
        error: response.status === 403
          ? "Google Places rejected the request. Check that Places API (New) is enabled and the API key is allowed to use it."
          : "Google Places couldn't complete the search. Please try again shortly.",
        query,
      };
    }

    const payload = await response.json() as { places?: GooglePlace[] };
    const places: PlaceResult[] = (payload.places ?? [])
      .filter((place) => place.id && place.displayName?.text)
      .map((place) => ({
        id: place.id!,
        name: place.displayName!.text!,
        address: place.formattedAddress ?? "",
        website: place.websiteUri ?? null,
        phone: place.nationalPhoneNumber ?? null,
        rating: typeof place.rating === "number" ? place.rating : null,
        ratingCount: typeof place.userRatingCount === "number" ? place.userRatingCount : null,
        mapsUrl: place.googleMapsUri ?? null,
      }));

    return { places, error: null, query };
  } catch (error) {
    console.error("Google Places search error:", error);
    return {
      places: [],
      error: "The search timed out or could not reach Google Places. Please try again.",
      query,
    };
  }
}

export async function saveLead(place: PlaceResult): Promise<{ ok: boolean; message: string }> {
  if (
    !place ||
    typeof place.id !== "string" || place.id.length > 200 ||
    typeof place.name !== "string" || !place.name.trim() || place.name.length > 300
  ) {
    return { ok: false, message: "This business result is invalid. Search again and retry." };
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { ok: false, message: "Your session has expired. Sign in again to save leads." };
  }

  let { data: workspace, error: workspaceError } = await supabase
    .from("workspaces")
    .select("id")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (workspaceError) {
    console.error("Workspace lookup failed:", workspaceError.message);
    return { ok: false, message: "We couldn't access your workspace. Please try again." };
  }

  if (!workspace) {
    const { data: createdWorkspace, error: createWorkspaceError } = await supabase
      .from("workspaces")
      .insert({ name: "My Workspace", owner_id: user.id })
      .select("id")
      .single();

    if (createWorkspaceError || !createdWorkspace) {
      console.error("Workspace creation failed:", createWorkspaceError?.message);
      return { ok: false, message: "We couldn't prepare your workspace. Please try again." };
    }
    workspace = createdWorkspace;
  }

  const rating = typeof place.rating === "number" && Number.isFinite(place.rating)
    ? Math.min(5, Math.max(0, place.rating))
    : null;
  const ratingCount = typeof place.ratingCount === "number" && Number.isInteger(place.ratingCount)
    ? Math.min(10_000_000, Math.max(0, place.ratingCount))
    : null;
  const website = safeHttpUrl(place.website);
  const mapsUrl = safeHttpUrl(place.mapsUrl);
  const address = typeof place.address === "string" ? place.address.trim().slice(0, 500) : null;
  const phone = typeof place.phone === "string" ? place.phone.trim().slice(0, 60) : null;

  const metadata = {
    google_place_id: place.id,
    google_maps_url: mapsUrl,
    google_rating: rating,
    google_rating_count: ratingCount,
  };

  const { data: existingLead, error: duplicateCheckError } = await supabase
    .from("leads")
    .select("id")
    .eq("workspace_id", workspace.id)
    .contains("metadata", { google_place_id: place.id })
    .limit(1)
    .maybeSingle();

  if (duplicateCheckError) {
    console.error("Lead duplicate check failed:", duplicateCheckError.message);
    return { ok: false, message: "We couldn't check whether this lead is already saved." };
  }

  if (existingLead) {
    return { ok: true, message: "Already in your Prospects." };
  }

  const { error: insertError } = await supabase.from("leads").insert({
    workspace_id: workspace.id,
    business_name: place.name.trim(),
    website,
    phone,
    address,
    source: "google_places",
    status: "new",
    metadata,
    created_by: user.id,
  });

  if (insertError) {
    console.error("Lead save failed:", insertError.message);
    return { ok: false, message: "We couldn't save this lead. Please try again." };
  }

  return { ok: true, message: "Saved to Prospects." };
}
