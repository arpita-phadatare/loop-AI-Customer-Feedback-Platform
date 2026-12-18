
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  Sparkles,
  Activity,
  MessageSquare,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  Target,
  ChartPie,
  Tags,
  CalendarDays,
  ShieldAlert,
} from "lucide-react";

interface Feedback {
  id: string;
  content: string;
  channel: string;
  sentiment: "POS" | "NEG" | "NEU";
  sentimentScore: number;
  status: string;
  aiSummary?: string | null;
  createdAt: string;
}

interface ThemeData {
  id: string;
  name: string;
  count: number;
  confidence: number;
  color: string;
}

interface NegativeFeedback {
  id: string;
  content: string;
  aiSummary?: string | null;
  channel: string;
  sentimentScore: number;
  createdAt: string;
}

interface Recommendation {
  theme: string;
  count: number;
  confidence: number;
  priority: "HIGH" | "MEDIUM" | "LOW";
  recommendation: string;
}

export default function AIInsightsPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [themeData, setThemeData] = useState<ThemeData[]>([]);
  const [negativeFeedback, setNegativeFeedback] = useState<
    NegativeFeedback[]
  >([]);
  const [recommendations, setRecommendations] = useState<
    Recommendation[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchInsights() {
      try {
        const [feedbackRes, insightsRes] = await Promise.all([
          fetch("/api/dashboard/ai-insights"),
          fetch("/api/insights"),
        ]);

        if (!feedbackRes.ok || !insightsRes.ok) {
          throw new Error("Failed to fetch insights");
        }

        const feedbackResult = await feedbackRes.json();
        const insightsResult = await insightsRes.json();

        setFeedbacks(
          Array.isArray(feedbackResult)
            ? feedbackResult
            : []
        );

        setThemeData(
          Array.isArray(insightsResult.themes)
            ? insightsResult.themes
            : []
        );

        setNegativeFeedback(
          Array.isArray(insightsResult.negativeFeedback)
            ? insightsResult.negativeFeedback
            : []
        );

        setRecommendations(
          Array.isArray(insightsResult.recommendations)
            ? insightsResult.recommendations
            : []
        );
      } catch (err) {
        console.error("AI INSIGHTS ERROR:", err);
        setError("Unable to load AI insights.");
      } finally {
        setLoading(false);
      }
    }

    fetchInsights();
  }, []);

  const stats = useMemo(() => {
    const total = feedbacks.length;

    const positive = feedbacks.filter(
      (item) => item.sentiment === "POS"
    ).length;

    const negative = feedbacks.filter(
      (item) => item.sentiment === "NEG"
    ).length;

    const neutral = feedbacks.filter(
      (item) => item.sentiment === "NEU"
    ).length;

    const averageScore =
      total > 0
        ? feedbacks.reduce(
            (sum, item) =>
              sum + Number(item.sentimentScore || 0),
            0
          ) / total
        : 0;

    return {
      total,
      positive,
      negative,
      neutral,
      positivePercent: total
        ? Math.round((positive / total) * 100)
        : 0,
      negativePercent: total
        ? Math.round((negative / total) * 100)
        : 0,
      neutralPercent: total
        ? Math.round((neutral / total) * 100)
        : 0,
      averageScore,
    };
  }, [feedbacks]);

  const sentimentData = [
    {
      name: "Positive",
      value: stats.positive,
    },
    {
      name: "Neutral",
      value: stats.neutral,
    },
    {
      name: "Negative",
      value: stats.negative,
    },
  ];

  const healthScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        stats.positivePercent -
          stats.negativePercent +
          50
      )
    )
  );

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7 pb-8">

      {/* PAGE HEADER */}
      <section>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/20 bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-300">
            <Sparkles size={13} />
            AI Powered
          </span>

          <span className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-400">
            Customer intelligence
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          AI Insights
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
          Understand customer sentiment, discover emerging themes and
          turn AI-powered feedback analysis into actionable insights.
        </p>
      </section>

      {loading ? (
        <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/65">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-slate-700 border-t-violet-500" />
          <p className="mt-4 text-sm text-slate-400">
            Loading AI insights...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-8 text-center">
          <AlertTriangle
            size={28}
            className="mx-auto text-rose-400"
          />
          <p className="mt-3 text-sm text-rose-300">{error}</p>
        </div>
      ) : (
        <>
          {/* KPI CARDS */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {/* HEALTH SCORE */}
            <div className="rounded-2xl border border-violet-500/20 bg-slate-900/70 p-5 transition hover:border-violet-500/40">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-400">
                  AI Health Score
                </p>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                  <Activity size={19} />
                </div>
              </div>

              <div className="mt-4 flex items-end gap-2">
                <p className="text-3xl font-bold tracking-tight text-white">
                  {healthScore}%
                </p>
                <span className="mb-1 text-xs text-slate-500">
                  Overall health
                </span>
              </div>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-violet-500 transition-all"
                  style={{ width: `${healthScore}%` }}
                />
              </div>

              <p className="mt-3 text-xs text-slate-500">
                Overall customer health
              </p>
            </div>

            {/* TOTAL FEEDBACK */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5 transition hover:border-sky-500/30">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-400">
                  Total Feedback
                </p>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400">
                  <MessageSquare size={19} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-bold tracking-tight text-white">
                {stats.total.toLocaleString()}
              </p>

              <p className="mt-3 text-xs text-slate-500">
                AI analyzed responses
              </p>
            </div>

            {/* POSITIVE SENTIMENT */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5 transition hover:border-emerald-500/30">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-400">
                  Positive Sentiment
                </p>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                  <TrendingUp size={19} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-bold tracking-tight text-white">
                {stats.positivePercent}%
              </p>

              <p className="mt-3 text-xs text-emerald-400">
                {stats.positive.toLocaleString()} positive feedback
              </p>
            </div>

            {/* NEGATIVE SENTIMENT */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5 transition hover:border-rose-500/30">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-400">
                  Needs Attention
                </p>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
                  <AlertTriangle size={19} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-bold tracking-tight text-white">
                {stats.negative.toLocaleString()}
              </p>

              <p className="mt-3 text-xs text-rose-400">
                Negative feedback
              </p>
            </div>
          </section>

          {/* AI ACTION CENTER */}
          <section className="overflow-hidden rounded-2xl border border-violet-500/20 bg-slate-900/65">
            <div className="flex flex-col gap-3 border-b border-slate-800 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                  <Lightbulb size={20} />
                </div>

                <div>
                  <h2 className="text-base font-semibold text-white">
                    AI Action Center
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Recommended actions based on customer feedback
                  </p>
                </div>
              </div>

              <span className="w-fit rounded-lg border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-300">
                {recommendations.length} recommendations
              </span>
            </div>

            <div className="p-5 sm:p-6">
              {recommendations.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-8 text-center">
                  <Lightbulb
                    size={25}
                    className="mx-auto text-slate-600"
                  />
                  <p className="mt-3 text-sm text-slate-400">
                    No recommendations available yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recommendations.map((item) => (
                    <div
                      key={item.theme}
                      className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 transition hover:border-slate-700 sm:p-5"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-semibold text-white">
                              {item.theme}
                            </h3>

                            <span
                              className={`rounded-md border px-2 py-1 text-[10px] font-semibold tracking-wide ${
                                item.priority === "HIGH"
                                  ? "border-rose-500/20 bg-rose-500/10 text-rose-400"
                                  : item.priority === "MEDIUM"
                                  ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
                                  : "border-slate-700 bg-slate-800 text-slate-400"
                              }`}
                            >
                              {item.priority} PRIORITY
                            </span>
                          </div>

                          <p className="mt-3 text-sm leading-6 text-slate-400">
                            {item.recommendation}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-row gap-5 border-t border-slate-800 pt-3 lg:flex-col lg:gap-2 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                          <div>
                            <p className="text-lg font-bold text-white">
                              {item.count}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Feedback
                            </p>
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-violet-300">
                              {Math.round(item.confidence * 100)}%
                            </p>
                            <p className="text-[11px] text-slate-500">
                              AI confidence
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* CHARTS */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">

            {/* SENTIMENT DISTRIBUTION */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                  <ChartPie size={18} />
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Sentiment Distribution
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Customer sentiment detected by AI
                  </p>
                </div>
              </div>

              <div className="h-[300px]">
                {stats.total === 0 ? (
                  <div className="flex h-full items-center justify-center text-sm text-slate-500">
                    No feedback available
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sentimentData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="46%"
                        outerRadius={90}
                        innerRadius={55}
                        paddingAngle={3}
                      >
                        <Cell fill="#22c55e" />
                        <Cell fill="#eab308" />
                        <Cell fill="#ef4444" />
                      </Pie>

                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          border: "1px solid #334155",
                          borderRadius: "12px",
                          color: "#fff",
                        }}
                      />

                      <Legend
                        verticalAlign="bottom"
                        iconType="circle"
                        wrapperStyle={{
                          fontSize: "12px",
                          color: "#94a3b8",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-slate-800 pt-4">
                <div>
                  <p className="text-lg font-bold text-emerald-400">
                    {stats.positivePercent}%
                  </p>
                  <p className="text-[11px] text-slate-500">Positive</p>
                </div>

                <div>
                  <p className="text-lg font-bold text-amber-400">
                    {stats.neutralPercent}%
                  </p>
                  <p className="text-[11px] text-slate-500">Neutral</p>
                </div>

                <div>
                  <p className="text-lg font-bold text-rose-400">
                    {stats.negativePercent}%
                  </p>
                  <p className="text-[11px] text-slate-500">Negative</p>
                </div>
              </div>
            </div>

            {/* SENTIMENT SCORE */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                  <Target size={18} />
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Sentiment Score
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Average sentiment score
                  </p>
                </div>
              </div>

              <div className="mt-8 rounded-xl border border-slate-800 bg-slate-950/50 p-5">
                <p className="text-xs text-slate-500">
                  Average score
                </p>

                <p className="mt-2 text-4xl font-bold tracking-tight text-white">
                  {stats.averageScore.toFixed(2)}
                </p>

                <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
                  <span>Score magnitude</span>
                  <span className="font-semibold text-violet-300">
                    {Math.round(
                      Math.min(100, Math.abs(stats.averageScore) * 100)
                    )}%
                  </span>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-violet-500 transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.abs(stats.averageScore) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
                  <p className="text-[11px] text-slate-500">
                    Positive
                  </p>
                  <p className="mt-2 text-xl font-bold text-emerald-400">
                    {stats.positive}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
                  <p className="text-[11px] text-slate-500">
                    Neutral
                  </p>
                  <p className="mt-2 text-xl font-bold text-amber-400">
                    {stats.neutral}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
                  <p className="text-[11px] text-slate-500">
                    Negative
                  </p>
                  <p className="mt-2 text-xl font-bold text-rose-400">
                    {stats.negative}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* AI THEMES */}
          <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/65">
            <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-5 sm:px-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-500/10 text-fuchsia-400">
                <Tags size={18} />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-white">
                  AI Themes
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Topics detected across customer feedback
                </p>
              </div>

              <span className="ml-auto rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-1.5 text-xs text-slate-400">
                {themeData.length} themes
              </span>
            </div>

            <div className="p-5 sm:p-6">
              {themeData.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  No themes available.
                </div>
              ) : (
                <div className="h-[360px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={themeData}
                      layout="vertical"
                      margin={{
                        top: 10,
                        right: 30,
                        left: 20,
                        bottom: 10,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#1e293b"
                        horizontal={false}
                      />

                      <XAxis
                        type="number"
                        allowDecimals={false}
                        stroke="#64748b"
                        tick={{ fontSize: 11 }}
                      />

                      <YAxis
                        type="category"
                        dataKey="name"
                        stroke="#64748b"
                        width={130}
                        tick={{ fontSize: 12, fill: "#94a3b8" }}
                      />

                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          border: "1px solid #334155",
                          borderRadius: "12px",
                          color: "#fff",
                        }}
                      />

                      <Bar
                        dataKey="count"
                        name="Feedback"
                        fill="#a855f7"
                        radius={[0, 6, 6, 0]}
                        barSize={22}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </section>

          {/* NEGATIVE FEEDBACK */}
          <section className="overflow-hidden rounded-2xl border border-rose-500/20 bg-slate-900/65">
            <div className="flex flex-col gap-3 border-b border-slate-800 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
                  <ShieldAlert size={19} />
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Negative Feedback Requiring Attention
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Recent customer issues detected by AI
                  </p>
                </div>
              </div>

              <span className="w-fit rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300">
                {negativeFeedback.length} issues
              </span>
            </div>

            <div className="p-5 sm:p-6">
              {negativeFeedback.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-8 text-center">
                  <ShieldAlert
                    size={25}
                    className="mx-auto text-slate-600"
                  />
                  <p className="mt-3 text-sm text-slate-400">
                    No negative feedback detected.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {negativeFeedback.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 transition hover:border-rose-500/20 sm:p-5"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md border border-rose-500/20 bg-rose-500/10 px-2 py-1 text-[10px] font-semibold tracking-wide text-rose-400">
                              NEGATIVE
                            </span>

                            <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-400">
                              {item.channel}
                            </span>
                          </div>

                          <p className="mt-3 text-sm leading-7 text-slate-300">
                            {item.aiSummary || item.content}
                          </p>

                          <p className="mt-3 text-xs text-slate-500">
                            Sentiment score:{" "}
                            <span className="font-medium text-rose-300">
                              {item.sentimentScore}
                            </span>
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 text-xs text-slate-500">
                          <CalendarDays size={14} />
                          {new Date(
                            item.createdAt
                          ).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
