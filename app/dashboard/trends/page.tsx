
"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  TrendingUp,
  TrendingDown,
  Zap,
  Sparkles,
  Lightbulb,
  BarChart3,
  CalendarDays,
  AlertTriangle,
} from "lucide-react";

interface TrendPoint {
  date: string;
  count: number;
}

interface ThemeTrend {
  id: string;
  name: string;
  total: number;
  currentPeriod: number;
  previousPeriod: number;
  changePercent: number;
  isSpike: boolean;
  isEmerging: boolean;
  trendDirection: "UP" | "DOWN" | "STABLE";
  severity: "HIGH" | "MEDIUM" | "LOW";
  insight: string;
  negativeRate: number;
  positiveRate: number;
  currentNegative: number;
  currentPositive: number;
  currentNeutral: number;
  trend: TrendPoint[];
}

interface ThemeTrendsResponse {
  days: number;
  themes: ThemeTrend[];
}

export default function ThemeTrendsPage() {
  const [days, setDays] = useState("30");
  const [themes, setThemes] = useState<ThemeTrend[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadThemeTrends() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/dashboard/theme-trends?days=${days}`
        );

        if (!response.ok) {
          throw new Error("Failed to load theme trends");
        }

        const data: ThemeTrendsResponse = await response.json();

        setThemes(data.themes);
      } catch (err) {
        console.error(err);
        setError("Unable to load theme trends.");
      } finally {
        setLoading(false);
      }
    }

    loadThemeTrends();
  }, [days]);

  const maxCount = Math.max(
    ...themes.flatMap((theme) =>
      theme.trend.map((point) => point.count)
    ),
    1
  );

  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-7 pb-8">

      {/* HEADER */}

      <section className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10">
              <Activity className="h-5 w-5 text-violet-300" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Theme Trends
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Customer topic intelligence
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-300">
              <Sparkles size={13} />
              AI Monitoring
            </span>
          </div>

          <p className="max-w-2xl text-sm leading-6 text-slate-400">
            Track customer themes, volume changes, sentiment patterns and
            emerging spikes to understand what matters to your customers.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label
            htmlFor="trend-period"
            className="text-xs font-medium text-slate-400"
          >
            Analysis period
          </label>

          <select
            id="trend-period"
            value={days}
            onChange={(e) => setDays(e.target.value)}
            className="min-w-[180px] rounded-xl border border-slate-700/70 bg-[#111c30] px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="60">Last 60 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </div>
      </section>

      {/* LOADING */}

      {loading && (
        <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-[#0d1628]">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-700 border-t-violet-500" />
          <p className="mt-4 text-sm font-medium text-slate-300">
            Loading theme trends...
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Analyzing customer activity
          </p>
        </div>
      )}

      {/* ERROR */}

      {!loading && error && (
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-6">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-rose-400" />
            <div>
              <h2 className="font-semibold text-rose-300">
                Unable to load theme trends
              </h2>
              <p className="mt-1 text-sm text-rose-300/70">
                {error}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* EMPTY */}

      {!loading && !error && themes.length === 0 && (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-[#0d1628] p-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10">
            <BarChart3 className="h-7 w-7 text-violet-400" />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-white">
            No theme data available
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
            Add more customer feedback to start seeing theme trends,
            sentiment changes and emerging topics.
          </p>
        </div>
      )}

      {/* THEME CARDS */}

      {!loading && !error && themes.length > 0 && (
        <section className="grid grid-cols-1 gap-5 2xl:grid-cols-2">
          {themes.map((theme) => (
            <div
              key={theme.id}
              className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#0d1628] transition hover:border-violet-500/30"
            >
              {/* THEME HEADER */}

              <div className="border-b border-slate-800/80 p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10">
                      <BarChart3 className="h-5 w-5 text-violet-400" />
                    </div>

                    <div className="min-w-0">
                      <h2 className="break-words text-lg font-semibold text-white">
                        {theme.name}
                      </h2>

                      <p className="mt-1 text-xs text-slate-500">
                        {theme.total.toLocaleString()} total feedback
                      </p>
                    </div>
                  </div>

                  <div
                    className={`w-fit shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                      theme.previousPeriod === 0 && theme.currentPeriod > 0
                        ? "border-sky-400/20 bg-sky-500/10 text-sky-300"
                        : theme.changePercent > 0
                          ? "border-emerald-400/20 bg-emerald-500/10 text-emerald-300"
                          : theme.changePercent < 0
                            ? "border-rose-400/20 bg-rose-500/10 text-rose-300"
                            : "border-slate-700 bg-slate-800/70 text-slate-400"
                    }`}
                  >
                    {theme.previousPeriod === 0 && theme.currentPeriod > 0
                      ? "New Activity"
                      : `${theme.changePercent > 0 ? "+" : ""}${theme.changePercent}%`}
                  </div>
                </div>
              </div>

              <div className="space-y-5 p-5 sm:p-6">

                {/* PERIOD COMPARISON */}

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-800 bg-[#111c30]/70 p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <CalendarDays size={14} />
                      Current period
                    </div>

                    <p className="mt-3 text-2xl font-bold text-white">
                      {theme.currentPeriod.toLocaleString()}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Last {days} days
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#111c30]/70 p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Activity size={14} />
                      Previous period
                    </div>

                    <p className="mt-3 text-2xl font-bold text-white">
                      {theme.previousPeriod.toLocaleString()}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Comparison baseline
                    </p>
                  </div>
                </div>

                {/* SENTIMENT BREAKDOWN */}

                <div className="rounded-xl border border-slate-800 bg-[#111c30]/50 p-4">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        Customer Sentiment
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Current period distribution
                      </p>
                    </div>

                    <span className="rounded-full border border-rose-400/20 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-300">
                      {theme.negativeRate}% Negative
                    </span>
                  </div>

                  <div className="space-y-4">

                    {/* POSITIVE */}

                    <div>
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="font-medium text-emerald-400">
                          Positive
                        </span>
                        <span className="text-slate-300">
                          {theme.currentPositive}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-emerald-400 transition-all"
                          style={{
                            width: `${theme.positiveRate}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* NEGATIVE */}

                    <div>
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="font-medium text-rose-400">
                          Negative
                        </span>
                        <span className="text-slate-300">
                          {theme.currentNegative}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-rose-400 transition-all"
                          style={{
                            width: `${
                              theme.currentPeriod > 0
                                ? (theme.currentNegative /
                                    theme.currentPeriod) *
                                  100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* NEUTRAL */}

                    <div>
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="font-medium text-slate-400">
                          Neutral
                        </span>
                        <span className="text-slate-300">
                          {theme.currentNeutral}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-slate-500 transition-all"
                          style={{
                            width: `${
                              theme.currentPeriod > 0
                                ? (theme.currentNeutral /
                                    theme.currentPeriod) *
                                  100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* INTELLIGENCE ALERTS */}

                <div className="space-y-3">

                  {theme.isSpike && (
                    <div className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-500/5 p-4">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10">
                        <Zap className="h-4 w-4 text-amber-400" />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-amber-300">
                          Theme Spike Detected
                        </p>
                        <p className="mt-1 text-xs leading-5 text-amber-200/60">
                          Feedback has increased significantly compared
                          with the previous period.
                        </p>
                      </div>
                    </div>
                  )}

                  {theme.isEmerging && (
                    <div className="flex items-start gap-3 rounded-xl border border-violet-400/20 bg-violet-500/5 p-4">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10">
                        <Sparkles className="h-4 w-4 text-violet-400" />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-violet-300">
                          New Theme Emerging
                        </p>
                        <p className="mt-1 text-xs leading-5 text-violet-200/60">
                          This theme is newly appearing with at least 3
                          feedback responses. Monitor it closely.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* TREND DIRECTION + SEVERITY */}

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
                        theme.trendDirection === "UP"
                          ? "border-orange-400/20 bg-orange-500/10 text-orange-300"
                          : theme.trendDirection === "DOWN"
                            ? "border-sky-400/20 bg-sky-500/10 text-sky-300"
                            : "border-slate-700 bg-slate-800/70 text-slate-400"
                      }`}
                    >
                      {theme.trendDirection === "UP" ? (
                        <TrendingUp size={13} />
                      ) : theme.trendDirection === "DOWN" ? (
                        <TrendingDown size={13} />
                      ) : (
                        <Activity size={13} />
                      )}

                      {theme.trendDirection === "UP"
                        ? "Trending Up"
                        : theme.trendDirection === "DOWN"
                          ? "Trending Down"
                          : "Stable"}
                    </span>

                    <span
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                        theme.severity === "HIGH"
                          ? "border-rose-400/20 bg-rose-500/10 text-rose-300"
                          : theme.severity === "MEDIUM"
                            ? "border-amber-400/20 bg-amber-500/10 text-amber-300"
                            : "border-emerald-400/20 bg-emerald-500/10 text-emerald-300"
                      }`}
                    >
                      {theme.severity} Priority
                    </span>
                  </div>

                  {/* SMART INSIGHT */}

                  <div className="rounded-xl border border-slate-700/70 bg-slate-800/30 p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-amber-400" />
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Smart Trend Insight
                      </p>
                    </div>

                    <p className="text-sm leading-6 text-slate-300">
                      {theme.insight}
                    </p>
                  </div>
                </div>

                {/* VOLUME TREND */}

                <div className="border-t border-slate-800 pt-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        Volume Over Time
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Daily customer feedback activity
                      </p>
                    </div>

                    <span className="rounded-lg border border-slate-700 bg-slate-800/50 px-2.5 py-1 text-xs text-slate-400">
                      {days} days
                    </span>
                  </div>

                  {theme.trend.length === 0 ? (
                    <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-slate-700 text-sm text-slate-500">
                      No current-period activity
                    </div>
                  ) : (
                    <div className="max-h-[280px] space-y-3 overflow-y-auto pr-1">
                      {theme.trend.map((point) => (
                        <div key={point.date}>
                          <div className="mb-1.5 flex items-center justify-between text-xs">
                            <span className="text-slate-500">
                              {new Date(point.date).toLocaleDateString()}
                            </span>

                            <span className="font-medium text-slate-300">
                              {point.count}
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-violet-400 transition-all"
                              style={{
                                width: `${Math.max(
                                  (point.count / maxCount) * 100,
                                  8
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
