import Link from "next/link";
import { signOut } from "@/app/auth/actions";

type AppSidebarProps = {
  active: "overview" | "find-leads" | "audits" | "prospects";
  email?: string | null;
};

const navigation = [
  { id: "overview", label: "Overview", icon: "◫", href: "/" },
  { id: "find-leads", label: "Find leads", icon: "⌕", href: "/find-leads", badge: "NEW" },
  { id: "audits", label: "Website audits", icon: "◎", href: "/audits" },
  { id: "prospects", label: "Prospects", icon: "♧", href: "/prospects" },
] as const;

export default function AppSidebar({ active, email }: AppSidebarProps) {
  return (
    <aside className="sticky top-0 z-30 flex h-auto min-w-0 flex-col border-b border-white/10 bg-[#0c1220] px-4 py-4 shadow-xl shadow-black/10 lg:h-screen lg:border-b-0 lg:border-r lg:px-5 lg:py-5">
      <Link href="/" className="flex shrink-0 items-center gap-3 px-1 no-underline">
        <span className="grid size-10 place-items-center rounded-xl bg-violet-500 text-lg font-black text-white shadow-lg shadow-violet-950/40">L</span>
        <span>
          <span className="block text-base font-bold tracking-tight text-white">LeadPilot <span className="text-violet-300">AI</span></span>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Prospecting workspace</span>
        </span>
      </Link>

      <div className="mt-6 hidden text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 lg:block">Workspace</div>
      <nav aria-label="Main navigation" className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:mt-3 lg:flex-col lg:overflow-visible lg:pb-0">
        {navigation.map((item) => {
          const isActive = active === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-xs transition lg:py-3 lg:text-sm ${isActive ? "bg-violet-500/15 font-semibold text-violet-200 ring-1 ring-inset ring-violet-400/20" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
            >
              <span className="w-5 text-center text-lg">{item.icon}</span>
              {item.label}
              {"badge" in item && <span className="ml-1 rounded-md bg-violet-500/20 px-1.5 py-0.5 text-[9px] font-bold text-violet-200 lg:ml-auto">{item.badge}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden rounded-2xl border border-white/10 bg-white/[0.03] p-4 lg:block">
        <div className="text-xs font-semibold text-white">Your workspace is ready</div>
        <p className="mt-2 text-xs leading-5 text-slate-400">Find businesses, review website opportunities, and build your prospect pipeline.</p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-3/4 rounded-full bg-violet-400" />
        </div>
        <div className="mt-2 text-[10px] text-slate-500">Core tools available</div>
      </div>

      <div className="mt-3 flex shrink-0 items-center gap-3 border-t border-white/10 pt-3 lg:mt-5 lg:pt-5">
        <div className="hidden size-9 shrink-0 place-items-center rounded-full bg-slate-700 text-xs font-bold text-slate-200 lg:grid">LP</div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold text-slate-200">My workspace</div>
          <div className="max-w-[190px] truncate text-[10px] text-slate-500">{email ?? "Signed in"}</div>
        </div>
        <form action={signOut}>
          <button type="submit" className="text-[10px] font-semibold text-slate-400 transition hover:text-white">Sign out</button>
        </form>
      </div>
    </aside>
  );
}
