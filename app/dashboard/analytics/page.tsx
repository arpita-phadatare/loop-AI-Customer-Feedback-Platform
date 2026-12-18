
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  MessageSquare,
  TrendingUp,
  TrendingDown,
  Activity,
  Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface Feedback {
  id: string;
  content: string;
  channel: string;
  sentiment: "POS" | "NEG" | "NEU";
  sentimentScore: number;
  createdAt: string;
  aiSummary?: string | null;
}

interface Theme {
  id: string;
  name: string;
  count: number;
  confidence: number;
  color: string;
}

const chartTooltipStyle = {
  backgroundColor: "#111c30",
  border: "1px solid #263650",
  borderRadius: "12px",
  color: "#f8fafc",
};

const chartAxisStyle = {
  fill: "#94a3b8",
  fontSize: 12,
};

export default function AnalyticsPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("ALL");

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const [feedbackRes, insightsRes] = await Promise.all([
          fetch("/api/feedback?all=true&analytics=true"),
          fetch("/api/insights"),
        ]);

        if (!feedbackRes.ok || !insightsRes.ok) {
          throw new Error("Failed to load analytics");
        }

        const feedbackData = await feedbackRes.json();
        const insightsData = await insightsRes.json();

        const feedbackList = Array.isArray(feedbackData.data)
          ? feedbackData.data
          : Array.isArray(feedbackData.feedback)
            ? feedbackData.feedback
            : [];

        setFeedbacks(feedbackList);

        setThemes(
          Array.isArray(insightsData.themes)
            ? insightsData.themes
            : []
        );
      } catch (err) {
        console.error("ANALYTICS ERROR:", err);
        setError("Unable to load analytics.");
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  const filteredFeedback = useMemo(() => {
    if (period === "ALL") return feedbacks;

    const days = Number(period);
    const start = new Date();

    start.setDate(start.getDate() - days);

    return feedbacks.filter(
      (item) => new Date(item.createdAt) >= start
    );
  }, [feedbacks, period]);

  const stats = useMemo(() => {
    const total = filteredFeedback.length;

    const positive = filteredFeedback.filter(
      (item) => item.sentiment === "POS"
    ).length;

    const negative = filteredFeedback.filter(
      (item) => item.sentiment === "NEG"
    ).length;

    const neutral = filteredFeedback.filter(
      (item) => item.sentiment === "NEU"
    ).length;

    const avgScore =
      total > 0
        ? filteredFeedback.reduce(
            (sum, item) =>
              sum + Number(item.sentimentScore || 0),
            0
          ) / total
        : 0;

    const positiveRate =
      total > 0
        ? Math.round((positive / total) * 100)
        : 0;

    const negativeRate =
      total > 0
        ? Math.round((negative / total) * 100)
        : 0;

    return {
      total,
      positive,
      negative,
      neutral,
      avgScore,
      positiveRate,
      negativeRate,
    };
  }, [filteredFeedback]);

  const sentimentData = [
    { name: "Positive", value: stats.positive },
    { name: "Neutral", value: stats.neutral },
    { name: "Negative", value: stats.negative },
  ];

  const channelData = useMemo(() => {
    const map: Record<
      string,
      {
        channel: string;
        total: number;
        positive: number;
        negative: number;
      }
    > = {};

    filteredFeedback.forEach((item) => {
      if (!map[item.channel]) {
        map[item.channel] = {
          channel: item.channel,
          total: 0,
          positive: 0,
          negative: 0,
        };
      }

      map[item.channel].total += 1;

      if (item.sentiment === "POS") {
        map[item.channel].positive += 1;
      }

      if (item.sentiment === "NEG") {
        map[item.channel].negative += 1;
      }
    });

    return Object.values(map);
  }, [filteredFeedback]);

  const trendData = useMemo(() => {
    const map: Record<
      string,
      {
        date: string;
        total: number;
        positive: number;
        negative: number;
      }
    > = {};

    filteredFeedback.forEach((item) => {
      const date = new Date(item.createdAt).toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
        }
      );

      if (!map[date]) {
        map[date] = {
          date,
          total: 0,
          positive: 0,
          negative: 0,
        };
      }

      map[date].total += 1;

      if (item.sentiment === "POS") {
        map[date].positive += 1;
      }

      if (item.sentiment === "NEG") {
        map[date].negative += 1;
      }
    });

    return Object.values(map).slice(-14);
  }, [filteredFeedback]);

  const topThemes = useMemo(() => {
    return [...themes]
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [themes]);

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7 pb-8">

      {/* HEADER */}

      <section className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10">
              <BarChart3 className="h-5 w-5 text-violet-300" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Analytics
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Customer intelligence overview
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-300">
              <Sparkles size={13} />
              Intelligence
            </span>
          </div>

          <p className="max-w-2xl text-sm leading-6 text-slate-400">
            Understand customer sentiment, feedback trends and emerging
            themes across your customer channels.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label
            htmlFor="analytics-period"
            className="text-xs font-medium text-slate-400"
          >
            Reporting period
          </label>

          <select
            id="analytics-period"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="min-w-[180px] rounded-xl border border-slate-700/70 bg-[#111c30] px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
          >
            <option value="ALL">All time</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </div>
      </section>

      {/* LOADING */}

      {loading ? (
        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-[#0d1628]">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-700 border-t-violet-500" />
          <p className="mt-4 text-sm font-medium text-slate-300">
            Loading analytics...
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Preparing your customer insights
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-6">
          <div className="flex items-center gap-3">
            <Activity className="h-5 w-5 text-rose-400" />
            <div>
              <h2 className="font-semibold text-rose-300">
                Analytics unavailable
              </h2>
              <p className="mt-1 text-sm text-rose-300/70">
                {error}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* KPI CARDS */}

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">

            <div className="group rounded-2xl border border-slate-800/80 bg-[#0d1628] p-5 transition hover:border-violet-500/30">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
                  <MessageSquare className="h-5 w-5 text-violet-400" />
                </div>
                <span className="text-xs text-slate-500">
                  All channels
                </span>
              </div>

              <p className="mt-5 text-sm text-slate-400">
                Total Feedback
              </p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-white">
                {stats.total.toLocaleString()}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Customer responses analyzed
              </p>
            </div>

            <div className="group rounded-2xl border border-slate-800/80 bg-[#0d1628] p-5 transition hover:border-emerald-500/30">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                  <TrendingUp className="h-5 w-5 text-emerald-400" />
                </div>
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
                  Positive
                </span>
              </div>

              <p className="mt-5 text-sm text-slate-400">
                Positive Rate
              </p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-white">
                {stats.positiveRate}%
              </p>
              <p className="mt-2 text-xs text-emerald-400">
                {stats.positive.toLocaleString()} positive feedback
              </p>
            </div>

            <div className="group rounded-2xl border border-slate-800/80 bg-[#0d1628] p-5 transition hover:border-rose-500/30">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10">
                  <TrendingDown className="h-5 w-5 text-rose-400" />
                </div>
                <span className="rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-400">
                  Negative
                </span>
              </div>

              <p className="mt-5 text-sm text-slate-400">
                Negative Rate
              </p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-white">
                {stats.negativeRate}%
              </p>
              <p className="mt-2 text-xs text-rose-400">
                {stats.negative.toLocaleString()} negative feedback
              </p>
            </div>

            <div className="group rounded-2xl border border-slate-800/80 bg-[#0d1628] p-5 transition hover:border-sky-500/30">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10">
                  <Activity className="h-5 w-5 text-sky-400" />
                </div>
                <span className="rounded-full bg-sky-500/10 px-2.5 py-1 text-xs font-medium text-sky-400">
                  AI Score
                </span>
              </div>

              <p className="mt-5 text-sm text-slate-400">
                Avg Sentiment Score
              </p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-white">
                {stats.avgScore.toFixed(2)}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Average AI sentiment score
              </p>
            </div>

          </section>

          {/* TREND + SENTIMENT */}

          <section className="grid grid-cols-1 gap-5 2xl:grid-cols-3">

            {/* FEEDBACK TREND */}

            <div className="rounded-2xl border border-slate-800/80 bg-[#0d1628] p-5 sm:p-6 2xl:col-span-2">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10">
                      <TrendingUp className="h-4 w-4 text-violet-400" />
                    </div>
                    <h2 className="text-base font-semibold text-white">
                      Feedback Trend
                    </h2>
                  </div>

                  <p className="mt-2 text-sm text-slate-500">
                    Feedback volume and sentiment over time
                  </p>
                </div>

                <span className="w-fit rounded-lg border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-xs text-slate-400">
                  Latest 14 dates
                </span>
              </div>

              <div className="mt-6 h-[300px] w-full sm:h-[330px]">
                {trendData.length === 0 ? (
                  <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-700 text-sm text-slate-500">
                    No trend data available.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={trendData}
                      margin={{
                        top: 10,
                        right: 10,
                        left: -18,
                        bottom: 0,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#263449"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="date"
                        tick={chartAxisStyle}
                        axisLine={false}
                        tickLine={false}
                        dy={10}
                      />

                      <YAxis
                        allowDecimals={false}
                        tick={chartAxisStyle}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip
                        contentStyle={chartTooltipStyle}
                        cursor={{ stroke: "#64748b", strokeDasharray: "4 4" }}
                      />

                      <Legend
                        verticalAlign="top"
                        align="right"
                        iconType="circle"
                        wrapperStyle={{
                          fontSize: "12px",
                          paddingBottom: "20px",
                        }}
                      />

                      <Line
                        type="monotone"
                        dataKey="total"
                        name="Total"
                        stroke="#a78bfa"
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />

                      <Line
                        type="monotone"
                        dataKey="positive"
                        name="Positive"
                        stroke="#34d399"
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />

                      <Line
                        type="monotone"
                        dataKey="negative"
                        name="Negative"
                        stroke="#fb7185"
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* SENTIMENT MIX */}

            <div className="rounded-2xl border border-slate-800/80 bg-[#0d1628] p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10">
                  <Activity className="h-4 w-4 text-emerald-400" />
                </div>
                <h2 className="text-base font-semibold text-white">
                  Sentiment Mix
                </h2>
              </div>

              <p className="mt-2 text-sm text-slate-500">
                Overall customer sentiment distribution
              </p>

              <div className="mt-3 h-[250px] w-full">
                {stats.total === 0 ? (
                  <div className="flex h-full items-center justify-center text-sm text-slate-500">
                    No sentiment data.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sentimentData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={62}
                        outerRadius={94}
                        paddingAngle={4}
                        stroke="none"
                      >
                        <Cell fill="#34d399" />
                        <Cell fill="#fbbf24" />
                        <Cell fill="#fb7185" />
                      </Pie>

                      <Tooltip contentStyle={chartTooltipStyle} />

                      <Legend
                        verticalAlign="bottom"
                        iconType="circle"
                        wrapperStyle={{
                          fontSize: "12px",
                          paddingTop: "12px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="mt-2 grid grid-cols-3 gap-2 border-t border-slate-800 pt-4">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span className="text-xs text-slate-500">Positive</span>
                  </div>
                  <p className="mt-1 text-lg font-semibold text-white">
                    {stats.positive}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    <span className="text-xs text-slate-500">Neutral</span>
                  </div>
                  <p className="mt-1 text-lg font-semibold text-white">
                    {stats.neutral}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-rose-400" />
                    <span className="text-xs text-slate-500">Negative</span>
                  </div>
                  <p className="mt-1 text-lg font-semibold text-white">
                    {stats.negative}
                  </p>
                </div>
              </div>
            </div>

          </section>

          {/* CHANNEL PERFORMANCE */}

          <section className="rounded-2xl border border-slate-800/80 bg-[#0d1628] p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/10">
                    <BarChart3 className="h-4 w-4 text-sky-400" />
                  </div>
                  <h2 className="text-base font-semibold text-white">
                    Channel Performance
                  </h2>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  Compare feedback sentiment across customer channels.
                </p>
              </div>

              <span className="w-fit rounded-lg border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-xs text-slate-400">
                {channelData.length} channels
              </span>
            </div>

            <div className="mt-6 h-[300px] w-full sm:h-[330px]">
              {channelData.length === 0 ? (
                <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-700 text-sm text-slate-500">
                  No channel data available.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={channelData}
                    margin={{
                      top: 10,
                      right: 10,
                      left: -18,
                      bottom: 0,
                    }}
                    barGap={8}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#263449"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="channel"
                      tick={chartAxisStyle}
                      axisLine={false}
                      tickLine={false}
                      dy={10}
                    />

                    <YAxis
                      allowDecimals={false}
                      tick={chartAxisStyle}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip contentStyle={chartTooltipStyle} />

                    <Legend
                      verticalAlign="top"
                      align="right"
                      iconType="circle"
                      wrapperStyle={{
                        fontSize: "12px",
                        paddingBottom: "20px",
                      }}
                    />

                    <Bar
                      dataKey="positive"
                      name="Positive"
                      fill="#34d399"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={42}
                    />

                    <Bar
                      dataKey="negative"
                      name="Negative"
                      fill="#fb7185"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={42}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </section>

          {/* TOP CUSTOMER THEMES */}

          <section className="rounded-2xl border border-slate-800/80 bg-[#0d1628] p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10">
                    <BarChart3 className="h-4 w-4 text-violet-400" />
                  </div>

                  <h2 className="text-base font-semibold text-white">
                    Top Customer Themes
                  </h2>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  Most frequently detected topics in customer feedback.
                </p>
              </div>

              <span className="w-fit rounded-lg border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-xs text-slate-400">
                Top {topThemes.length} themes
              </span>
            </div>

            {topThemes.length === 0 ? (
              <div className="mt-6 flex min-h-[120px] items-center justify-center rounded-xl border border-dashed border-slate-700 text-sm text-slate-500">
                No themes available.
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {topThemes.map((theme, index) => (
                  <div
                    key={theme.id}
                    className="rounded-xl border border-slate-800 bg-[#111c30]/70 p-5 transition hover:border-violet-500/30 hover:bg-[#142039]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-xs font-semibold text-violet-300">
                          {String(index + 1).padStart(2, "0")}
                        </div>

                        <div className="min-w-0">
                          <p className="break-words font-semibold text-slate-100">
                            {theme.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {theme.count.toLocaleString()} feedback
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-full border border-violet-400/20 bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-300">
                        {Math.round(theme.confidence * 100)}% AI
                      </span>
                    </div>

                    <div className="mt-5">
                      <div className="mb-2 flex items-center justify-between text-xs">
                        <span className="text-slate-500">
                          AI confidence
                        </span>
                        <span className="font-medium text-slate-300">
                          {Math.round(theme.confidence * 100)}%
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-600 to-violet-400 transition-all"
                          style={{
                            width: `${Math.min(
                              100,
                              theme.confidence * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
