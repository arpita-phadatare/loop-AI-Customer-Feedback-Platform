
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Search,
  Filter,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Minus,
  Calendar,
  Sparkles,
  Plus,
  X,
  Upload,
} from "lucide-react";

interface Feedback {
  id: string;
  content: string;
  channel: string;
  sourceRef?: string | null;
  customerLabel?: string | null;
  sentiment: "POS" | "NEG" | "NEU";
  sentimentScore: number;
  status: string;
  aiSummary?: string | null;
  createdAt: string;
}

export default function FeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalFeedback, setTotalFeedback] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [allFeedbackStats, setAllFeedbackStats] = useState<
    { sentiment: "POS" | "NEG" | "NEU" }[]
  >([]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [formData, setFormData] = useState({
    content: "",
    channel: "Website",
    customerLabel: "",
    sourceRef: "",
  });

  const [search, setSearch] = useState("");
  const [sentimentFilter, setSentimentFilter] = useState("ALL");
  const [channelFilter, setChannelFilter] = useState("ALL");
  const [userRole, setUserRole] = useState<string | null>(null);

  const [importing, setImporting] = useState(false);
  const [simulating, setSimulating] = useState(false);

  const canManageFeedback =
    userRole === "ADMIN" || userRole === "ANALYST";

  // FETCH USER ROLE
  useEffect(() => {
    async function fetchUserRole() {
      try {
        const res = await fetch("/api/auth/session");

        if (!res.ok) return;

        const session = await res.json();
        setUserRole(session?.user?.role ?? null);
      } catch (error) {
        console.error("ROLE FETCH ERROR:", error);
      }
    }

    fetchUserRole();
  }, []);

  // FETCH FEEDBACK
  useEffect(() => {
    async function fetchFeedback() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`/api/feedback?page=${currentPage}`);

        if (!res.ok) {
          throw new Error("Failed to fetch feedback");
        }

        const data = await res.json();

        setFeedbacks(data.data || []);
        setTotalFeedback(data.pagination?.total || 0);
        setTotalPages(data.pagination?.totalPages || 1);
      } catch (err) {
        console.error("FEEDBACK ERROR:", err);
        setError("Unable to load feedback. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchFeedback();
  }, [currentPage]);

  // FETCH ALL FEEDBACK FOR STATISTICS
  useEffect(() => {
    async function fetchAllFeedbackStats() {
      try {
        const res = await fetch("/api/feedback?all=true&analytics=true");

        if (!res.ok) {
          throw new Error("Failed to fetch feedback statistics");
        }

        const data = await res.json();
        setAllFeedbackStats(data.data || []);
      } catch (err) {
        console.error("FEEDBACK STATS ERROR:", err);
      }
    }

    fetchAllFeedbackStats();
  }, []);

  // ADD FEEDBACK
  async function handleAddFeedback(e: FormEvent) {
    e.preventDefault();

    if (!formData.content.trim()) {
      setSubmitError("Please enter customer feedback.");
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError("");

      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create feedback");
      }

      setShowAddForm(false);

      setFormData({
        content: "",
        channel: "Website",
        customerLabel: "",
        sourceRef: "",
      });

      setCurrentPage(1);

      const feedbackRes = await fetch("/api/feedback?page=1");

      if (!feedbackRes.ok) {
        throw new Error("Feedback added, but list refresh failed.");
      }

      const feedbackData = await feedbackRes.json();

      setFeedbacks(feedbackData.data || []);
      setTotalFeedback(feedbackData.pagination?.total || 0);
      setTotalPages(feedbackData.pagination?.totalPages || 1);
    } catch (err) {
      console.error("ADD FEEDBACK ERROR:", err);

      setSubmitError(
        err instanceof Error ? err.message : "Failed to add feedback"
      );
    } finally {
      setSubmitting(false);
    }
  }

  // IMPORT CSV
  async function handleCSVImport(file: File, input: HTMLInputElement) {
    const uploadData = new FormData();
    uploadData.append("file", file);

    try {
      setImporting(true);

      const response = await fetch("/api/feedback/csv", {
        method: "POST",
        body: uploadData,
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.message || "CSV upload failed");
        return;
      }

      alert(
        `CSV imported successfully!\nImported: ${result.imported}\nSkipped: ${result.skipped}`
      );

      window.location.reload();
    } catch (error) {
      console.error("CSV upload error:", error);
      alert("CSV upload failed");
    } finally {
      setImporting(false);
      input.value = "";
    }
  }

  // SIMULATE CHANNEL
  async function handleSimulation() {
    const confirmed = window.confirm(
      "Import 5 sample feedback items from simulated channels?"
    );

    if (!confirmed) return;

    try {
      setSimulating(true);

      const response = await fetch("/api/feedback/simulate", {
        method: "POST",
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.message || "Simulation failed.");
        return;
      }

      alert(
        `Simulation completed!\nImported: ${result.imported}\nSkipped: ${result.skipped}`
      );

      window.location.reload();
    } catch (error) {
      console.error("SIMULATION ERROR:", error);
      alert("Unable to simulate feedback. Please try again.");
    } finally {
      setSimulating(false);
    }
  }

  // STATISTICS
  const stats = useMemo(() => {
    const positive = allFeedbackStats.filter(
      (item) => item.sentiment === "POS"
    ).length;

    const negative = allFeedbackStats.filter(
      (item) => item.sentiment === "NEG"
    ).length;

    const neutral = allFeedbackStats.filter(
      (item) => item.sentiment === "NEU"
    ).length;

    return {
      total: totalFeedback,
      positive,
      negative,
      neutral,
    };
  }, [allFeedbackStats, totalFeedback]);

  // CHANNELS
  const channels = useMemo(() => {
    return Array.from(new Set(feedbacks.map((item) => item.channel)));
  }, [feedbacks]);

  // FILTERED FEEDBACK
  const filteredFeedback = useMemo(() => {
    return feedbacks.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch =
        !query ||
        item.content.toLowerCase().includes(query) ||
        item.aiSummary?.toLowerCase().includes(query) ||
        item.customerLabel?.toLowerCase().includes(query);

      const matchesSentiment =
        sentimentFilter === "ALL" || item.sentiment === sentimentFilter;

      const matchesChannel =
        channelFilter === "ALL" || item.channel === channelFilter;

      return matchesSearch && matchesSentiment && matchesChannel;
    });
  }, [feedbacks, search, sentimentFilter, channelFilter]);

  // SENTIMENT STYLE
  function sentimentStyle(sentiment: Feedback["sentiment"]) {
    if (sentiment === "POS") {
      return {
        badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
        icon: <ThumbsUp size={13} />,
        label: "Positive",
        score: "text-emerald-400",
      };
    }

    if (sentiment === "NEG") {
      return {
        badge: "bg-rose-500/10 text-rose-400 border-rose-500/20",
        icon: <ThumbsDown size={13} />,
        label: "Negative",
        score: "text-rose-400",
      };
    }

    return {
      badge: "bg-amber-500/10 text-amber-400 border-amber-500/20",
      icon: <Minus size={13} />,
      label: "Neutral",
      score: "text-amber-400",
    };
  }

  const statCards = [
    {
      label: "Total feedback",
      value: stats.total,
      icon: <MessageSquare size={19} />,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      label: "Positive",
      value: stats.positive,
      icon: <ThumbsUp size={19} />,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Negative",
      value: stats.negative,
      icon: <ThumbsDown size={19} />,
      color: "text-rose-400",
      bg: "bg-rose-500/10",
    },
    {
      label: "Neutral",
      value: stats.neutral,
      icon: <Minus size={19} />,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7 pb-8">
      {/* PAGE HEADER */}
      <section className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-violet-500/20 bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-300">
              Workspace
            </span>

            <span className="flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
              <Sparkles size={12} />
              AI powered
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Customer Feedback
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Monitor customer opinions, understand sentiment, and turn feedback
            into actionable insights.
          </p>
        </div>

        {canManageFeedback && (
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <label
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-violet-500/50 hover:bg-violet-500/10 hover:text-white ${
                importing ? "pointer-events-none opacity-60" : ""
              }`}
            >
              <Upload size={16} />
              {importing ? "Importing..." : "Import CSV"}

              <input
                type="file"
                accept=".csv"
                className="hidden"
                disabled={importing}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleCSVImport(file, e.target);
                }}
              />
            </label>

            <button
              type="button"
              onClick={handleSimulation}
              disabled={simulating}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-violet-500/50 hover:bg-violet-500/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles size={16} />
              {simulating ? "Simulating..." : "Simulate Channel"}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowAddForm(true);
                setSubmitError("");
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500"
            >
              <Plus size={17} />
              Add Feedback
            </button>
          </div>
        )}
      </section>

      {/* KPI CARDS */}
      {!loading && !error && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-800/90 bg-slate-900/65 p-5 transition hover:border-slate-700"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
                >
                  {stat.icon}
                </div>

                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  All time
                </span>
              </div>

              <p className="mt-5 text-sm text-slate-400">{stat.label}</p>

              <p className="mt-1 text-3xl font-bold tracking-tight text-white">
                {stat.value.toLocaleString()}
              </p>
            </div>
          ))}
        </section>
      )}

      {/* ADD FEEDBACK FORM */}
      {canManageFeedback && showAddForm && (
        <section className="overflow-hidden rounded-2xl border border-violet-500/25 bg-slate-900/80 shadow-xl shadow-black/10">
          <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-5 sm:px-6">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                  <Sparkles size={17} />
                </div>

                <h2 className="text-lg font-semibold text-white">
                  Add customer feedback
                </h2>
              </div>

              <p className="mt-2 text-sm text-slate-400">
                LOOP will automatically analyze sentiment and identify themes.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowAddForm(false);
                setSubmitError("");
              }}
              aria-label="Close form"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleAddFeedback} className="space-y-5 p-5 sm:p-6">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Customer
              </label>

              <input
                type="text"
                value={formData.customerLabel}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    customerLabel: e.target.value,
                  })
                }
                placeholder="e.g. Rahul Sharma"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Channel
                </label>

                <select
                  value={formData.channel}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      channel: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-violet-500"
                >
                  <option value="Website">Website</option>
                  <option value="Email">Email</option>
                  <option value="App">App</option>
                  <option value="Social Media">Social Media</option>
                  <option value="Survey">Survey</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Source reference
                </label>

                <input
                  type="text"
                  value={formData.sourceRef}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      sourceRef: e.target.value,
                    })
                  }
                  placeholder="e.g. Ticket #1024"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Customer feedback <span className="text-rose-400">*</span>
              </label>

              <textarea
                value={formData.content}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    content: e.target.value,
                  })
                }
                placeholder="Enter the customer's feedback here..."
                rows={5}
                required
                className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10"
              />
            </div>

            {submitError && (
              <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                {submitError}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setSubmitError("");
                }}
                className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Sparkles size={15} />
                {submitting ? "Analyzing..." : "Analyze & Add Feedback"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* FILTER BAR */}
      <section className="rounded-2xl border border-slate-800/90 bg-slate-900/65 p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter size={16} className="text-violet-400" />
          <h2 className="text-sm font-semibold text-white">
            Search and filters
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_190px_190px]">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search feedback, customer or AI summary..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950/70 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500"
            />
          </div>

          <select
            value={sentimentFilter}
            onChange={(e) => setSentimentFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-slate-300 outline-none transition focus:border-violet-500"
          >
            <option value="ALL">All sentiment</option>
            <option value="POS">Positive</option>
            <option value="NEG">Negative</option>
            <option value="NEU">Neutral</option>
          </select>

          <select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-slate-300 outline-none transition focus:border-violet-500"
          >
            <option value="ALL">All channels</option>

            {channels.map((channel) => (
              <option key={channel} value={channel}>
                {channel}
              </option>
            ))}
          </select>
        </div>

        {(search || sentimentFilter !== "ALL" || channelFilter !== "ALL") && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-500">
              {filteredFeedback.length} matching items on this page
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSentimentFilter("ALL");
                setChannelFilter("ALL");
              }}
              className="text-xs font-medium text-violet-400 transition hover:text-violet-300"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      {/* FEEDBACK LIST HEADER */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Feedback entries
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Customer feedback with AI-powered sentiment analysis
            </p>
          </div>

          {!loading && !error && (
            <span className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-400">
              {filteredFeedback.length} results on this page
            </span>
          )}
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-violet-500" />
            <p className="mt-4 text-sm text-slate-400">
              Loading customer feedback...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-8 text-center">
            <p className="text-sm text-rose-300">{error}</p>
            <button
              type="button"
              onClick={() => setCurrentPage((page) => page)}
              className="mt-4 rounded-lg border border-rose-500/30 px-4 py-2 text-sm text-rose-300 transition hover:bg-rose-500/10"
            >
              Try again
            </button>
          </div>
        ) : filteredFeedback.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 text-slate-500">
              <MessageSquare size={25} />
            </div>

            <h3 className="mt-4 font-semibold text-white">
              No feedback found
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Try changing your search or filters to find customer feedback.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFeedback.map((item) => {
              const style = sentimentStyle(item.sentiment);

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-800/90 bg-slate-900/65 p-5 transition hover:border-slate-700 sm:p-6"
                >
                  <div className="flex flex-col gap-5 xl:flex-row xl:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${style.badge}`}
                        >
                          {style.icon}
                          {style.label}
                        </span>

                        <span className="rounded-lg border border-slate-700/70 bg-slate-800/70 px-2.5 py-1 text-xs text-slate-400">
                          {item.channel}
                        </span>

                        <span className="rounded-lg border border-slate-700/70 bg-slate-800/70 px-2.5 py-1 text-xs text-slate-400">
                          {item.status}
                        </span>
                      </div>

                      <p className="mt-4 whitespace-pre-wrap break-words text-sm font-medium leading-7 text-slate-100 sm:text-base">
                        {item.content}
                      </p>

                      {item.aiSummary && (
                        <div className="mt-5 rounded-xl border border-violet-500/15 bg-violet-500/[0.045] p-4">
                          <div className="flex items-center gap-2 text-sm font-semibold text-violet-300">
                            <Sparkles size={15} />
                            AI Summary
                          </div>

                          <p className="mt-2 text-sm leading-6 text-slate-400">
                            {item.aiSummary}
                          </p>
                        </div>
                      )}

                      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-slate-800 pt-4 text-xs text-slate-500">
                        {item.customerLabel && (
                          <span>
                            Customer:{" "}
                            <span className="font-medium text-slate-300">
                              {item.customerLabel}
                            </span>
                          </span>
                        )}

                        {item.sourceRef && (
                          <span>
                            Source:{" "}
                            <span className="font-medium text-slate-300">
                              {item.sourceRef}
                            </span>
                          </span>
                        )}

                        <span className="flex items-center gap-1.5">
                          <Calendar size={13} />
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-slate-800 pt-4 xl:min-w-[135px] xl:flex-col xl:items-end xl:justify-start xl:border-l xl:border-t-0 xl:pl-5 xl:pt-1">
                      <div className="xl:text-right">
                        <p className="text-xs font-medium text-slate-500">
                          Sentiment score
                        </p>

                        <p
                          className={`mt-1 text-2xl font-bold tabular-nums ${style.score}`}
                        >
                          {Number(item.sentimentScore).toFixed(2)}
                        </p>
                      </div>

                      <span className="rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1.5 text-[11px] text-slate-500">
                        AI analyzed
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* PAGINATION */}
      {!loading && !error && totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-4 sm:flex-row">
          <p className="text-xs text-slate-500">
            Page {currentPage} of {totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="rounded-xl border border-violet-500/20 bg-violet-500/10 px-4 py-2.5 text-sm font-semibold text-violet-300">
              {currentPage}
            </span>

            <button
              type="button"
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={currentPage === totalPages}
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* RESULT COUNT */}
      {!loading && !error && (
        <p className="pb-2 text-center text-xs text-slate-500">
          Showing {filteredFeedback.length} of {feedbacks.length} feedback items
          on this page
          <span className="mx-2 text-slate-700">•</span>
          Total feedback: {totalFeedback}
        </p>
      )}
    </div>
  );
}
