
"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

interface TrendData {
  date: string;
  positive: number;
  negative: number;
  neutral: number;
}

const series = [
  { key: "positive", name: "Positive", color:  "#34D399" },
  { key: "negative", name: "Negative", color:  "#FB7185" },
  { key: "neutral", name: "Neutral", color:    "#A78BFA" },
] as const;

export default function SentimentChart() {
  const [data, setData] = useState<TrendData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchTrend() {
      try {
        const res = await fetch("/api/dashboard/trends", {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Failed to load trend data");
        }

        const result = await res.json();

        if (!Array.isArray(result)) {
          throw new Error("Invalid trend data received");
        }

        setData(result);
      } catch (err: unknown) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message || "Something went wrong");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchTrend();
    return () => controller.abort();
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-[#111A2D] p-6 shadow-lg shadow-black/10">
        <div className="mb-6">
          <div className="h-6 w-44 animate-pulse rounded-md bg-gray-800" />
          <div className="mt-2 h-4 w-60 animate-pulse rounded-md bg-gray-800" />
        </div>
        <div className="h-[350px] animate-pulse rounded-xl bg-gray-800/70" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-[#111A2D] p-6">
        <h2 className="font-semibold text-white">Sentiment Trend</h2>
        <p className="mt-2 text-sm text-red-300">{error}</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-[#111A2D] p-8">
        <h2 className="font-semibold text-white">Sentiment Trend</h2>
        <p className="mt-2 text-sm text-gray-400">
          No trend data available for this period.
        </p>
      </div>
    );
  }

  return (
    <section className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[#151E32] to-[#101827] p-5 shadow-xl shadow-black/20 transition-all duration-300 hover:border-violet-400/20 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
            Sentiment Trend
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Daily customer sentiment distribution
          </p>
        </div>

        <span className="rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300">
          Daily overview
        </span>
      </div>

      <div className="h-[320px] w-full sm:h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 12, right: 12, left: -16, bottom: 4 }}
          >
            <CartesianGrid
              stroke="#26334A"
              strokeDasharray="3 6"
              vertical={false}
            />

            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "#94A3B8" }}
              tickMargin={12}
              minTickGap={24}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "#94A3B8" }}
              tickMargin={8}
              allowDecimals={false}
              width={38}
            />

            <Tooltip
              cursor={{ stroke: "#64748B", strokeDasharray: "4 4" }}
              contentStyle={{
                backgroundColor: "#0B1220",
                border: "1px solid #334155",
                borderRadius: "12px",
                padding: "12px 14px",
                color: "#F8FAFC",
                boxShadow: "0 12px 30px rgba(0,0,0,0.3)",
              }}
              labelStyle={{
                color: "#CBD5E1",
                fontSize: "12px",
                fontWeight: 600,
                marginBottom: "8px",
              }}
              itemStyle={{
                fontSize: "12px",
                paddingTop: "3px",
                paddingBottom: "3px",
              }}
              formatter={(value, name) => [value ?? 0, name]}
            />

            <Legend
              verticalAlign="bottom"
              align="left"
              height={34}
              iconType="circle"
              iconSize={8}
              wrapperStyle={{
                paddingTop: "14px",
                fontSize: "12px",
                color: "#CBD5E1",
              }}
            />

            {series.map((item) => (
              <Line
                key={item.key}
                type="monotone"
                dataKey={item.key}
                name={item.name}
                stroke={item.color}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                dot={false}
                activeDot={{
                  r: 5,
                  stroke: "#0F172A",
                  strokeWidth: 2,
                  fill: item.color,
                }}
                connectNulls={false}
                animationDuration={700}
                animationEasing="ease-out"
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
