
"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

interface TrendData {
  date: string;
  positive: number;
  negative: number;
  neutral: number;
}

interface VolumeData {
  date: string;
  total: number;
}

export default function VolumeOverTime() {
  const [data, setData] = useState<VolumeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchVolume() {
      try {
        const response = await fetch("/api/dashboard/trends", {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch volume data");
        }

        const result: TrendData[] = await response.json();

        const formattedData: VolumeData[] = result.map((item) => ({
          date: item.date,
          total:
            item.positive +
            item.negative +
            item.neutral,
        }));

        setData(formattedData);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        console.error("VOLUME OVER TIME ERROR:", err);
        setError("Unable to load feedback volume.");
            } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchVolume();

    return () => controller.abort();
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-[#111A2D] p-6 shadow-lg shadow-black/10">
        <div className="mb-6">
          <div className="h-6 w-48 animate-pulse rounded-lg bg-white/[0.07]" />
          <div className="mt-3 h-4 w-64 animate-pulse rounded-lg bg-white/[0.05]" />
        </div>

        <div className="h-[320px] animate-pulse rounded-xl bg-white/[0.05]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-[#111A2D] p-6 text-rose-400">
        {error}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-[#111A2D] p-10 text-center text-slate-400">
        No feedback volume data available.
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[#151E32] to-[#101827] p-5 shadow-xl shadow-black/20 transition-all duration-300 hover:border-violet-400/20 sm:p-6">

      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-500/[0.07] blur-3xl" />

      <div className="relative mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-white">
            Volume Over Time
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Daily customer feedback volume.
          </p>
        </div>

        <span className="rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300">
          Activity Trends
        </span>
      </div>

      <div className="relative h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{
              top: 10,
              right: 10,
              left: -10,
              bottom: 5,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#26334A"
              vertical={false}
            />

            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 12,
                fill: "#94A3B8",
              }}
              tickFormatter={(value) =>
                new Date(value).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              }
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 12,
                fill: "#94A3B8",
              }}
              allowDecimals={false}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#111A2D",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "12px",
                color: "#fff",
                boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
              }}
              labelStyle={{
                color: "#CBD5E1",
                marginBottom: "6px",
              }}
              labelFormatter={(value) =>
                new Date(String(value)).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              }
                formatter={(value) => [
                Number(value),
                "Total Feedback",
              ]}
            />

            <Line
              type="monotone"
              dataKey="total"
              name="Total Feedback"
              stroke="#A78BFA"
              strokeWidth={3}
              dot={false}
              activeDot={{
                r: 6,
                fill: "#A78BFA",
                stroke: "#151E32",
                strokeWidth: 3,
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
