"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

export default function AuditButton({ leadId }: { leadId: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [auditId, setAuditId] = useState("");

  function handleAudit() {
    setMessage("");
    setAuditId("");
    startTransition(async () => {
      try {
        const response = await fetch("/api/audits", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ leadId }) });
        const result = await response.json() as { ok: boolean; message: string; auditId?: string };
        setMessage(result.message);
        if (result.ok && result.auditId) setAuditId(result.auditId);
      } catch {
        setMessage("The audit request failed. Please try again.");
      }
    });
  }

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <button
        type="button"
        onClick={handleAudit}
        disabled={pending}
        className="rounded-lg border border-cyan-300/25 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400/20 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Auditing website…" : "◎ Audit website"}
      </button>
      {message && (
        <span role="status" className="max-w-56 text-right text-[10px] text-slate-400">
          {message} {auditId && <Link href="/audits" className="text-cyan-300 underline">View report</Link>}
        </span>
      )}
    </div>
  );
}
