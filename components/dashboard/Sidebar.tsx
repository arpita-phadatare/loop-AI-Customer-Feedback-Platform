
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  Brain,
  BarChart3,
  TrendingUp,
  Settings,
  Sparkles,
  FileText,
} from "lucide-react";

const navigation = [
  {
    label: "OVERVIEW",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "WORKSPACE",
    items: [
      {
        name: "Feedback",
        href: "/dashboard/feedback",
        icon: MessageSquare,
        aliases: ["/dashboard/inbox"],
      },
      { name: "AI Insights", href: "/dashboard/ai-insights", icon: Brain },
      { name: "Ask LOOP", href: "/ask", icon: Sparkles },
    ],
  },
  {
    label: "ANALYTICS",
    items: [
      { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
      { name: "Theme Trends", href: "/dashboard/trends", icon: TrendingUp },
      { name: "VOC Reports", href: "/dashboard/reports", icon: FileText },
    ],
  },
  {
    label: "PREFERENCES",
    items: [
      { name: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
];

const mobileNavigation = navigation.flatMap((section) => section.items);

export default function Sidebar() {
  const pathname = usePathname();

  const isActive = (href: string, aliases: string[] = []) => {
    const matches = (path: string) =>
      path === "/dashboard"
        ? pathname === path
        : pathname === path || pathname.startsWith(`${path}/`);

    return matches(href) || aliases.some(matches);
  };

  const renderLink = (
    item: (typeof mobileNavigation)[number],
    mobile = false
  ) => {
    const active = isActive(item.href, item.aliases ?? []);
    const Icon = item.icon;

    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        title={mobile ? item.name : undefined}
        className={
          mobile
            ? `flex min-w-[72px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[10px] font-medium transition-colors ${
                active
                  ? "bg-violet-500/15 text-violet-300"
                  : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
              }`
            : `group flex items-center gap-3 rounded-xl border px-3.5 py-3 text-sm font-medium transition-all duration-200 ${
                active
                  ? "border-violet-400/20 bg-gradient-to-r from-violet-500/20 to-blue-500/10 text-white shadow-lg shadow-violet-950/20"
                  : "border-transparent text-slate-400 hover:border-white/[0.06] hover:bg-white/[0.05] hover:text-white"
              }`
        }
      >
        <Icon
          size={mobile ? 19 : 19}
          className={
            active
              ? "text-violet-300"
              : "text-slate-500 transition-colors group-hover:text-violet-300"
          }
        />

        <span className={mobile ? "whitespace-nowrap" : ""}>
          {item.name}
        </span>

        {!mobile && active && (
          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.8)]" />
        )}
      </Link>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col border-r border-white/[0.07] bg-[#0B1020] px-5 py-7 md:flex">
        <Link href="/dashboard" className="mb-10 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 shadow-lg shadow-violet-500/20">
            <Sparkles size={21} className="text-white" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-wide text-white">
              LOOP
            </h1>
            <p className="text-[10px] font-semibold tracking-[2px] text-slate-500">
              CUSTOMER INTELLIGENCE
            </p>
          </div>
        </Link>

        <nav className="flex-1 space-y-8 overflow-y-auto">
          {navigation.map((section) => (
            <div key={section.label}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[2px] text-slate-500">
                {section.label}
              </p>

              <div className="space-y-1.5">
                {section.items.map((item) => renderLink(item))}
              </div>
            </div>
          ))}
        </nav>

        <div className="mt-6 rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-xs font-semibold text-slate-300">
              AI Intelligence Platform
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">
            Turning customer feedback into actionable insights.
          </p>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.08] bg-[#0B1020]/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl md:hidden"
      >
        <div className="flex items-center gap-1 overflow-x-auto">
          {mobileNavigation.map((item) => renderLink(item, true))}
        </div>
      </nav>
    </>
  );
}
