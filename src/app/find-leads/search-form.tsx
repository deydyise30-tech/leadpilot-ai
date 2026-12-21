"use client";

import { useActionState, useState, useTransition } from "react";
import { saveLead, searchPlaces } from "./actions";
import type { PlaceResult, SearchState } from "./types";

const initialState: SearchState = { places: [], error: null, query: "" };

function SaveButton({ place }: { place: PlaceResult }) {
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function handleSave() {
    startTransition(async () => {
      const result = await saveLead(place);
      setMessage(result.message);
      if (result.ok) setSaved(true);
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleSave}
        disabled={saved || pending}
        className="rounded-lg border border-violet-400/30 bg-violet-500/15 px-3 py-2 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Saving…" : saved ? "✓ Saved" : "＋ Save lead"}
      </button>
      {message && <span role="status" className="max-w-36 text-right text-[10px] text-slate-400">{message}</span>}
    </div>
  );
}

export default function SearchForm() {
  const [state, formAction, pending] = useActionState(searchPlaces, initialState);

  return (
    <div>
      <form action={formAction} className="rounded-2xl border border-white/10 bg-[#111827]/80 p-5 sm:p-6">
        <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <label className="block">
            <span className="mb-2 block text-xs font-semibold text-slate-300">Business type</span>
            <input
              name="category"
              required
              minLength={2}
              maxLength={100}
              placeholder="e.g. dentists, gyms, restaurants"
              className="w-full rounded-xl border border-white/10 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/60 focus:ring-2 focus:ring-violet-400/10"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-xs font-semibold text-slate-300">Location</span>
            <input
              name="location"
              required
              minLength={2}
              maxLength={120}
              placeholder="e.g. Makati, Metro Manila"
              className="w-full rounded-xl border border-white/10 bg-[#0b1220] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/60 focus:ring-2 focus:ring-violet-400/10"
            />
          </label>
          <button
            type="submit"
            disabled={pending}
            className="rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-400 disabled:cursor-wait disabled:opacity-60"
          >
            {pending ? "Searching…" : "Find businesses"}
          </button>
        </div>
        <p className="mt-3 text-[11px] leading-5 text-slate-500">Searches Google Maps business listings. Each search returns up to 20 matches.</p>
      </form>

      {state.error && (
        <div role="alert" className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-sm text-amber-200">
          {state.error}
        </div>
      )}

      {state.query && !state.error && (
        <div className="mt-7 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">Search results</h2>
            <p className="mt-1 text-xs text-slate-500">Results for “{state.query}”</p>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-400">{state.places.length} found</span>
        </div>
      )}

      {state.places.length > 0 && (
        <div className="mt-4 rounded-2xl border border-white/10 bg-[#111827]/50 p-3 sm:p-4">
          <div className="grid gap-3">
          {state.places.map((place) => (
            <article key={place.id} className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#111827]/75 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h3 className="font-semibold text-white">{place.name}</h3>
                {place.address && <p className="mt-1 text-xs leading-5 text-slate-400">{place.address}</p>}
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
                  {place.phone && <span>☎ {place.phone}</span>}
                  {place.rating !== null && <span>★ {place.rating.toFixed(1)}{place.ratingCount !== null ? ` (${place.ratingCount.toLocaleString()} reviews)` : ""}</span>}
                  {place.website && <a href={place.website} target="_blank" rel="noreferrer" className="text-violet-300 hover:text-violet-200">Visit website ↗</a>}
                  {place.mapsUrl && <a href={place.mapsUrl} target="_blank" rel="noreferrer" className="text-violet-300 hover:text-violet-200">Google Maps ↗</a>}
                </div>
              </div>
              <SaveButton place={place} />
            </article>
          ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3 text-sm text-slate-400">
            <span className="text-xs text-slate-500">Google Maps ranks local results using relevance, distance, and prominence.</span>
            <span translate="no" className="whitespace-nowrap font-normal">Google Maps</span>
          </div>
        </div>
      )}

      {state.query && !state.error && state.places.length === 0 && (
        <div className="mt-5 rounded-2xl border border-white/10 bg-[#111827]/60 p-8 text-center">
          <p className="text-sm font-medium text-white">No businesses found</p>
          <p className="mt-2 text-xs text-slate-500">Try a broader business type or a nearby location.</p>
        </div>
      )}
    </div>
  );
}
