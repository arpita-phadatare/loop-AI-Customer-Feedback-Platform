
"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface ThemeData {
  name: string;
  count: number;
}

export default function ThemeChart() {
  const [data, setData] = useState<ThemeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAllThemes, setShowAllThemes] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchThemes() {
      try {
        const res = await fetch("/api/dashboard/themes", {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Failed to load themes");
        }

        const result = await res.json();
        setData(Array.isArray(result) ? result : []);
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

    fetchThemes();

    return () => controller.abort();
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-[#111A2D] p-6 shadow-lg shadow-black/10">
        <div className="mb-6">
          <div className="h-6 w-48 animate-pulse rounded-lg bg-white/[0.07]" />
          <div className="mt-3 h-4 w-64 animate-pulse rounded-lg bg-white/[0.05]" />
        </div>
        <div className="h-[350px] animate-pulse rounded-xl bg-white/[0.05]" />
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

  const sortedData = [...data].sort((a, b) => b.count - a.count);
  const topThemes = sortedData.slice(0, 8);

  if (topThemes.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-[#111A2D] p-10 text-center text-slate-400">
        No theme data available.
      </div>
    );
  }

  const shortName = (name: string) =>
    name.length > 16 ? `${name.slice(0, 16)}…` : name;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[#151E32] to-[#101827] p-5 shadow-xl shadow-black/20 transition-all duration-300 hover:border-violet-400/20 sm:p-6">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-blue-500/[0.06] blur-3xl" />

      <div className="relative mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-white">
            Customer Themes
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Most discussed customer topics
          </p>
        </div>

        <span className="rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
          Top 8
        </span>
      </div>

      <div className="relative h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={topThemes}
            layout="vertical"
            margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
          >
            <CartesianGrid
              horizontal={false}
              stroke="#26334A"
              strokeDasharray="3 3"
            />

            <XAxis
              type="number"
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "#94A3B8" }}
            />

            <YAxis
              type="category"
              dataKey="name"
              width={112}
              axisLine={false}
              tickLine={false}
              tickFormatter={shortName}
              tick={{ fontSize: 11, fill: "#CBD5E1" }}
            />

            <Tooltip
              cursor={{ fill: "rgba(139, 92, 246, 0.08)" }}
              contentStyle={{
                backgroundColor: "#111A2D",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "12px",
                color: "#fff",
              }}
              formatter={(value) => [Number(value), "Feedback"]}
            />

            <Bar
              dataKey="count"
              name="Feedback"
              fill="#8B5CF6"
              radius={[0, 6, 6, 0]}
              barSize={15}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="relative mt-5 border-t border-white/[0.07] pt-4">
        <button
          type="button"
          onClick={() => setShowAllThemes((prev) => !prev)}
          aria-expanded={showAllThemes}
          className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left transition-colors hover:bg-white/[0.04]"
        >
          <div>
            <h3 className="text-sm font-semibold text-white">
              All Customer Themes
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {sortedData.length} themes available
            </p>
          </div>

          <span className="text-sm font-semibold text-violet-300">
            {showAllThemes ? "Show less ↑" : "View all ↓"}
          </span>
        </button>

        {showAllThemes && (
          <div className="mt-3 max-h-[320px] overflow-y-auto rounded-xl border border-white/[0.07]">
            <table className="w-full min-w-[320px] text-left text-sm">
              <thead className="sticky top-0 bg-[#172238] text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">#</th>
                  <th className="px-4 py-3 font-semibold">Theme</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Feedback
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.06]">
                {sortedData.map((theme, index) => (
                  <tr
                    key={theme.name}
                    className="transition-colors hover:bg-violet-500/[0.05]"
                  >
                    <td className="px-4 py-3 text-slate-500">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-200">
                      {theme.name}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-violet-300">
                      {theme.count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
