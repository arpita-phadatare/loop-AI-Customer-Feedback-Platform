
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

interface Feedback {
  id: string;
  content: string;
  sentiment: string;
  sentimentScore: number;
  createdAt: string;
  customerLabel?: string;
}

export default function RecentFeedback() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchFeedback() {
      try {
        const res = await fetch("/api/feedback", {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Failed to load feedback");
        }

        const result = await res.json();

        setFeedbacks(
        Array.isArray(result.data) ? result.data.slice(0, 5) : []
);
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

    fetchFeedback();

    return () => controller.abort();
  }, []);

  function sentimentStyle(sentiment: string) {
    switch (sentiment) {
      case "POS":
        return "border-emerald-400/20 bg-emerald-500/10 text-emerald-300";

      case "NEG":
        return "border-rose-400/20 bg-rose-500/10 text-rose-300";

      default:
        return "border-amber-400/20 bg-amber-500/10 text-amber-300";
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-[#111A2D] p-6 shadow-lg shadow-black/10">
        <div className="mb-6">
          <div className="h-6 w-40 animate-pulse rounded-lg bg-white/[0.07]" />
          <div className="mt-3 h-4 w-56 animate-pulse rounded-lg bg-white/[0.05]" />
        </div>

        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-14 animate-pulse rounded-xl bg-white/[0.05]"
            />
          ))}
        </div>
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

  if (feedbacks.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-[#111A2D] p-10 text-center text-slate-400">
        No feedback found.
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[#151E32] to-[#101827] p-5 shadow-xl shadow-black/20 transition-all duration-300 hover:border-violet-400/20 sm:p-6">

      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-500/[0.06] blur-3xl" />

      <div className="relative mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-white">
            Recent Feedback
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Latest customer feedback
          </p>
        </div>

        <Link
          href="/dashboard/inbox"
          className="group flex items-center gap-2 rounded-xl border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-sm font-semibold text-violet-300 transition-all duration-200 hover:border-violet-400/40 hover:bg-violet-500/20"
        >
          View All

          <ArrowRight
            size={16}
            className="transition-transform duration-200 group-hover:translate-x-1"
          />
        </Link>
      </div>

      <div className="relative overflow-x-auto rounded-xl border border-white/[0.07]">
        <table className="min-w-full text-sm">
          <thead className="bg-white/[0.04]">
            <tr className="text-left text-slate-400">
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Feedback</th>
              <th className="px-4 py-3 font-semibold">Sentiment</th>
              <th className="px-4 py-3 font-semibold">Score</th>
              <th className="px-4 py-3 font-semibold">Date</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/[0.06]">
            {feedbacks.map((item) => (
              <tr
                key={item.id}
                className="transition-colors duration-200 hover:bg-violet-500/[0.05]"
              >
                <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-200">
                  {item.customerLabel || "Anonymous"}
                </td>

                <td className="max-w-sm truncate px-4 py-4 text-slate-400">
                  {item.content}
                </td>

                <td className="whitespace-nowrap px-4 py-4">
                  <span
                    className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${sentimentStyle(
                      item.sentiment
                    )}`}
                  >
                    {item.sentiment}
                  </span>
                </td>

                <td className="whitespace-nowrap px-4 py-4 font-semibold tabular-nums text-slate-300">
                  {Number(item.sentimentScore ?? 0).toFixed(2)}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-slate-500">
                  {new Date(item.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="relative mt-4 text-xs text-slate-500">
        Showing the 5 latest customer feedback entries.
      </p>
    </div>
  );
}
