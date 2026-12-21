"use client";

import { useState, useTransition } from "react";
import { Archive, Check, ChevronDown, LoaderCircle, Trash2 } from "lucide-react";
import { removeProspect, updateProspectStatus } from "./actions";

const statuses = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "converted", label: "Converted" },
  { value: "rejected", label: "Rejected" },
  { value: "archived", label: "Archived" },
] as const;

const statusStyles: Record<string, string> = {
  new: "lp-status lp-status-success",
  contacted: "lp-status lp-status-warning",
  qualified: "lp-status lp-status-success",
  converted: "lp-status lp-status-success",
  rejected: "lp-status lp-status-danger",
  archived: "lp-status",
};

export default function ProspectControls({ leadId, initialStatus }: { leadId: string; initialStatus: string }) {
  const [status, setStatus] = useState(initialStatus);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function changeStatus(next: string) {
    setMessage("");
    startTransition(async () => {
      const result = await updateProspectStatus(leadId, next);
      if (result.ok) setStatus(next);
      setMessage(result.message);
    });
  }

  function deleteProspect() {
    if (!window.confirm("Remove this prospect permanently? This cannot be undone.")) return;
    setMessage("");
    startTransition(async () => {
      const result = await removeProspect(leadId);
      setMessage(result.message);
      if (result.ok) window.location.reload();
    });
  }

  const label = statuses.find((item) => item.value === status)?.label ?? status;

  return (
    <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
      <span className={statusStyles[status] ?? "lp-status"}>{label}</span>
      <label className="relative">
        <span className="sr-only">Change prospect status</span>
        <select
          value={status}
          disabled={isPending}
          onChange={(event) => changeStatus(event.target.value)}
          className="min-h-9 appearance-none rounded-lg border border-white/10 bg-slate-950/50 py-2 pl-3 pr-8 text-xs font-semibold text-slate-200 outline-none transition hover:border-violet-300/30 focus:border-violet-300"
        >
          {statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
        <ChevronDown aria-hidden="true" size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
      </label>
      <button type="button" onClick={deleteProspect} disabled={isPending} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-400/15 bg-rose-400/[0.04] px-3 py-2 text-xs font-semibold text-rose-300 transition hover:border-rose-400/30 hover:bg-rose-400/10 disabled:opacity-50">
        {isPending ? <LoaderCircle size={14} className="animate-spin" /> : <Trash2 size={14} />}
        Remove
      </button>
      {message && <span role="status" className="basis-full text-right text-[11px] text-slate-400">{message}</span>}
    </div>
  );
}
