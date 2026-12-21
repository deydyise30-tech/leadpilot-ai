import Link from "next/link";
import {
  Gauge,
  LayoutDashboard,
  LogOut,
  Search,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { signOut } from "@/app/auth/actions";
import { APP_VERSION } from "@/lib/version";

type AppSidebarProps = {
  active: "overview" | "find-leads" | "audits" | "prospects";
  email?: string | null;
};

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, href: "/" },
  { id: "find-leads", label: "Find leads", icon: Search, href: "/find-leads", badge: "NEW" },
  { id: "audits", label: "Website audits", icon: Gauge, href: "/audits" },
  { id: "prospects", label: "Prospects", icon: UsersRound, href: "/prospects" },
] as const;

export default function AppSidebar({ active, email }: AppSidebarProps) {
  return (
    <aside className="sticky top-0 z-30 flex h-auto min-w-0 flex-col border-b border-white/[0.08] bg-[#0b1322]/95 px-4 py-4 shadow-xl shadow-black/10 backdrop-blur-xl lg:h-screen lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
      <Link href="/" className="flex shrink-0 items-center gap-3 px-1 no-underline">
        <span className="grid size-10 place-items-center rounded-xl border border-violet-300/20 bg-gradient-to-br from-violet-400 to-violet-700 text-lg font-black text-white shadow-lg shadow-violet-950/40">L</span>
        <span>
          <span className="block text-[15px] font-bold tracking-tight text-white">LeadPilot <span className="text-violet-300">AI</span></span>
          <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">Prospecting workspace</span>
        </span>
      </Link>

      <div className="mt-8 hidden px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 lg:block">Workspace</div>
      <nav aria-label="Main navigation" className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:mt-3 lg:flex-col lg:overflow-visible lg:pb-0">
        {navigation.map((item) => {
          const isActive = active === item.id;
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`group flex shrink-0 items-center gap-3 rounded-xl border px-3 py-2.5 text-xs transition-all duration-150 lg:py-3 lg:text-[13px] ${isActive ? "border-violet-300/15 bg-violet-400/[0.12] font-semibold text-violet-100 shadow-inner shadow-violet-400/[0.04]" : "border-transparent text-slate-400 hover:border-white/[0.06] hover:bg-white/[0.04] hover:text-slate-100"}`}
            >
              <Icon aria-hidden="true" size={17} strokeWidth={1.9} className={`shrink-0 ${isActive ? "text-violet-300" : "text-slate-500 group-hover:text-slate-300"}`} />
              {item.label}
              {"badge" in item && <span className="ml-1 rounded-md border border-violet-300/15 bg-violet-400/10 px-1.5 py-0.5 text-[8px] font-extrabold tracking-wide text-violet-200 lg:ml-auto">{item.badge}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden rounded-2xl border border-violet-300/10 bg-gradient-to-br from-violet-400/[0.08] to-white/[0.015] p-4 lg:block">
        <div className="flex items-center gap-2 text-xs font-semibold text-white">
          <Sparkles aria-hidden="true" size={15} className="text-violet-300" />
          Your workspace
        </div>
        <p className="mt-2 text-[11px] leading-5 text-slate-400">Discover businesses, review website opportunities, and grow your prospect pipeline.</p>
        <div className="mt-4 flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
          <span className="text-[10px] font-medium text-emerald-300">Core tools available</span>
        </div>
      </div>

      <div className="mt-3 flex shrink-0 items-center gap-3 border-t border-white/[0.08] pt-3 lg:mt-5 lg:pt-5">
        <div className="hidden size-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-[10px] font-bold text-slate-300 lg:grid">LP</div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold text-slate-200">My workspace</div>
          <div className="max-w-[190px] truncate text-[10px] text-slate-500">{email ?? "Signed in"}</div>
        </div>
        <form action={signOut}>
          <button type="submit" aria-label="Sign out" title="Sign out" className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-[10px] font-semibold text-slate-400 transition hover:bg-white/5 hover:text-white">
            <LogOut aria-hidden="true" size={15} />
            <span>Sign out</span>
          </button>
        </form>
      </div>
      <div className="mt-3 hidden px-1 lg:block"><span className="lp-version">LeadPilot · v{APP_VERSION}</span></div>
    </aside>
  );
}