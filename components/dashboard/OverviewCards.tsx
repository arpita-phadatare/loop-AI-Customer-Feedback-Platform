"use client";

import { useEffect, useState } from "react";
import StatCard from "@/components/dashboard/StatCard";

import {
  MessageSquare,
  Smile,
  Frown,
  Meh,
} from "lucide-react";

interface OverviewData {
  totalFeedback: number;
  positive: number;
  negative: number;
  neutral: number;
}

export default function OverviewCards() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


useEffect(() => {
  const controller = new AbortController();

  async function fetchOverview() {
    try {
      const res = await fetch("/api/dashboard/overview", {
        signal: controller.signal,
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error("Failed to load dashboard");
      }

      const result = await res.json();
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

  fetchOverview();

  return () => {
    controller.abort();
  };
}, []);


  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="h-32 rounded-2xl border border-white/[0.07] bg-[#111A2D] animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-[#111A2D] p-6 text-rose-400">  {error}
      </div>
    );
  }

  if (!data) return null;

  const total = data.totalFeedback || 1;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
    <StatCard
  title="Total Feedback"
  value={data.totalFeedback}
  color="text-blue-600"
  icon={<MessageSquare className="h-5 w-5 text-blue-600" />}
/>

<StatCard
  title="Positive"
  value={data.positive}
  percentage={`${Math.round((data.positive / total) * 100)}%`}
  color="text-green-600"
  icon={<Smile className="h-5 w-5 text-green-600" />}
/>

<StatCard
  title="Negative"
  value={data.negative}
  percentage={`${Math.round((data.negative / total) * 100)}%`}
  color="text-red-600"
  icon={<Frown className="h-5 w-5 text-red-600" />}
/>

<StatCard
  title="Neutral"
  value={data.neutral}
  percentage={`${Math.round((data.neutral / total) * 100)}%`}
  color="text-yellow-500"
  icon={<Meh className="h-5 w-5 text-yellow-500" />}
/>
</div>
  );
}
