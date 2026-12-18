
import { auth } from "@/auth";

import OverviewCards from "@/components/dashboard/OverviewCards";
import SentimentChart from "@/components/dashboard/SentimentChart";
import ThemeChart from "@/components/dashboard/ThemeChart";
import RecentFeedback from "@/components/dashboard/RecentFeedback";
import VolumeOverTime from "@/components/dashboard/VolumeOverTime";

export default async function DashboardPage() {
  const session = await auth();

  return (
    <div className="w-full max-w-none space-y-8">

      {/* Dashboard Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[2px] text-violet-400">
            Workspace Overview
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Welcome back, {session?.user?.name || "User"}
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Your customer intelligence overview.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-violet-400/20 bg-violet-500/10 px-4 py-2.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />

          <span className="text-xs font-semibold uppercase tracking-wider text-violet-200">
            {session?.user?.role || "USER"}
          </span>
        </div>
      </div>

      {/* Overview Statistics */}
      <section>
        <OverviewCards />
      </section>

      {/* Sentiment and Theme Analytics */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SentimentChart />
        <ThemeChart />
      </section>

      {/* Feedback Volume */}
      <section>
        <VolumeOverTime />
      </section>

      {/* Recent Customer Feedback */}
      <section>
        <RecentFeedback />
      </section>

    </div>
  );
}
