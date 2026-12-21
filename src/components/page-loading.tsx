import { LoaderCircle } from "lucide-react";
import AppSidebar from "@/components/app-sidebar";

export default function PageLoading({
  label = "Loading workspace",
  active,
}: {
  label?: string;
  active: "overview" | "find-leads" | "audits" | "prospects";
}) {
  return (
    <div className="lp-shell min-h-screen lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <AppSidebar active={active} />
      <main
        role="status"
        aria-live="polite"
        aria-label={label}
        className="min-h-[60vh] w-full px-5 py-8 sm:px-8 lg:px-12 lg:py-12"
      >
        <div className="mx-auto w-full max-w-6xl animate-pulse">
          <div className="h-3 w-28 rounded bg-violet-300/20" />
          <div className="mt-4 h-9 w-2/3 max-w-md rounded-lg bg-white/10" />
          <div className="mt-3 h-4 w-full max-w-xl rounded bg-white/[0.06]" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="h-28 rounded-2xl border border-white/10 bg-white/[0.035]" />
            <div className="h-28 rounded-2xl border border-white/10 bg-white/[0.035]" />
            <div className="h-28 rounded-2xl border border-white/10 bg-white/[0.035]" />
          </div>
          <div className="mt-5 space-y-3">
            <div className="h-24 rounded-2xl border border-white/10 bg-white/[0.035]" />
            <div className="h-24 rounded-2xl border border-white/10 bg-white/[0.035]" />
          </div>
        </div>
        <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-[#090d18]/35 backdrop-blur-[2px]">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#111827]/95 px-5 py-4 shadow-2xl shadow-black/30">
            <LoaderCircle size={20} className="animate-spin text-violet-300" />
            <span className="text-sm font-medium text-slate-200">{label}…</span>
          </div>
        </div>
      </main>
    </div>
  );
}
