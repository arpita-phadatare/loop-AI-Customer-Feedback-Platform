
"use client";

import { useEffect, useState } from "react";
import FeedbackTable from "@/components/dashboard/inbox/FeedbackTable";
import {
  Search,
  Filter,
  RefreshCcw,
  CalendarDays,
  Inbox,
  MessageSquare,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface Theme {
  name: string;
}

interface Feedback {
  id: string;
  customerLabel?: string;
  content: string;
  sentiment: string;
  status: string;
  channel: string;
  createdAt: string;
  themes?: Theme[];
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function InboxPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [search, setSearch] = useState("");
  const [sentiment, setSentiment] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [channel, setChannel] = useState("");
  const [theme, setTheme] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function fetchFeedback() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        params.set("page", String(pagination.page));

        if (search.trim()) params.set("search", search.trim());
        if (sentiment !== "ALL") params.set("sentiment", sentiment);
        if (status !== "ALL") params.set("status", status);
        if (channel.trim()) params.set("channel", channel.trim());
        if (theme.trim()) params.set("theme", theme.trim());
        if (from) params.set("from", from);
        if (to) params.set("to", to);

        const response = await fetch(
          `/api/feedback?${params.toString()}`,
          { signal: controller.signal }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to fetch feedback");
        }

        setFeedbacks(result.data || []);
        setPagination(result.pagination);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
        setFeedbacks([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchFeedback();

    return () => controller.abort();
  }, [
    search,
    sentiment,
    status,
    channel,
    theme,
    from,
    to,
    pagination.page,
    refreshKey,
  ]);

  function resetFilters() {
    setSearch("");
    setSentiment("ALL");
    setStatus("ALL");
    setChannel("");
    setTheme("");
    setFrom("");
    setTo("");
    setPagination((prev) => ({ ...prev, page: 1 }));
  }

  function changeFilter<T>(setter: (value: T) => void, value: T) {
    setter(value);
    setPagination((prev) => ({ ...prev, page: 1 }));
  }

  const hasActiveFilters =
    search.trim() !== "" ||
    sentiment !== "ALL" ||
    status !== "ALL" ||
    channel.trim() !== "" ||
    theme.trim() !== "" ||
    from !== "" ||
    to !== "";

  const startRecord =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) * pagination.limit + 1;

  const endRecord = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  );

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7 pb-8">
      {/* PAGE HEADER */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-violet-500/20 bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-300">
              Workspace
            </span>

            <span className="flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
              <Inbox size={12} />
              Feedback management
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Feedback Inbox
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Explore customer feedback, identify patterns, and keep track of
            customer sentiment and resolution status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRefreshKey((prev) => prev + 1)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-violet-500/50 hover:bg-violet-500/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <RefreshCcw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      {/* SUMMARY STRIP */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
            <MessageSquare size={20} />
          </div>

          <div>
            <p className="text-sm text-slate-400">Total feedback</p>
            <p className="mt-1 text-2xl font-bold text-white">
              {pagination.total.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400">
            <Inbox size={20} />
          </div>

          <div>
            <p className="text-sm text-slate-400">Current page</p>
            <p className="mt-1 text-2xl font-bold text-white">
              {pagination.totalPages > 0
                ? `${pagination.page} / ${pagination.totalPages}`
                : "0"}
            </p>
          </div>
        </div>
      </section>

      {/* FILTER PANEL */}
      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/65">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
              <SlidersHorizontal size={17} />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-white">
                Search & Filters
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Narrow down feedback using multiple conditions.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            disabled={!hasActiveFilters}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-violet-400 transition hover:bg-violet-500/10 hover:text-violet-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <X size={14} />
            Reset filters
          </button>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {/* SEARCH */}
          <div>
            <label className="mb-2 block text-xs font-medium text-slate-400">
              Search feedback
            </label>

            <div className="relative">
              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                type="text"
                placeholder="Search feedback or customer..."
                value={search}
                onChange={(e) =>
                  changeFilter(setSearch, e.target.value)
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10"
              />
            </div>
          </div>

          {/* SELECT FILTERS */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div>
              <label className="mb-2 block text-xs font-medium text-slate-400">
                Sentiment
              </label>

              <select
                value={sentiment}
                onChange={(e) =>
                  changeFilter(setSentiment, e.target.value)
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-slate-300 outline-none transition focus:border-violet-500"
              >
                <option value="ALL">All sentiments</option>
                <option value="POS">Positive</option>
                <option value="NEU">Neutral</option>
                <option value="NEG">Negative</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-400">
                Feedback status
              </label>

              <select
                value={status}
                onChange={(e) =>
                  changeFilter(setStatus, e.target.value)
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-slate-300 outline-none transition focus:border-violet-500"
              >
                <option value="ALL">All statuses</option>
                <option value="NEW">New</option>
                <option value="REVIEWED">Reviewed</option>
                <option value="ACTIONED">Actioned</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-400">
                Channel
              </label>

              <input
                type="text"
                placeholder="e.g. Email, Website"
                value={channel}
                onChange={(e) =>
                  changeFilter(setChannel, e.target.value)
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-400">
                Theme
              </label>

              <input
                type="text"
                placeholder="Enter exact theme name"
                value={theme}
                onChange={(e) =>
                  changeFilter(setTheme, e.target.value)
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500"
              />
            </div>
          </div>

          {/* DATE RANGE */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <CalendarDays size={15} className="text-violet-400" />
              <p className="text-xs font-medium text-slate-400">
                Date range
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs text-slate-500">
                  From date
                </label>

                <input
                  type="date"
                  aria-label="From date"
                  value={from}
                  max={to || undefined}
                  onChange={(e) =>
                    changeFilter(setFrom, e.target.value)
                  }
                  className="w-full min-w-0 rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-slate-300 outline-none transition focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs text-slate-500">
                  To date
                </label>

                <input
                  type="date"
                  aria-label="To date"
                  value={to}
                  min={from || undefined}
                  onChange={(e) =>
                    changeFilter(setTo, e.target.value)
                  }
                  className="w-full min-w-0 rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-sm text-slate-300 outline-none transition focus:border-violet-500"
                />
              </div>
            </div>
          </div>

          {/* ACTIVE FILTER INDICATOR */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
              <p className="text-xs text-slate-500">
                <Filter size={13} className="mr-1.5 inline" />
                Filters are currently active.
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-violet-400 hover:text-violet-300"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* FEEDBACK LIST */}
      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/65">
        <div className="flex flex-col gap-3 border-b border-slate-800 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-white">
              Feedback List
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Review and manage customer feedback entries.
            </p>
          </div>

          <span className="w-fit rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-1.5 text-xs font-medium text-slate-400">
            {pagination.total.toLocaleString()} total records
          </span>
        </div>

        <div className="p-4 sm:p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-violet-500" />

              <p className="mt-4 text-sm text-slate-400">
                Loading feedback...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 px-5 py-10 text-center">
              <p className="text-sm text-rose-300">{error}</p>

              <button
                type="button"
                onClick={() => setRefreshKey((prev) => prev + 1)}
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-rose-500/30 px-4 py-2 text-sm text-rose-300 transition hover:bg-rose-500/10"
              >
                <RefreshCcw size={14} />
                Try again
              </button>
            </div>
          ) : feedbacks.length === 0 ? (
            <div className="py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 text-slate-500">
                <Inbox size={25} />
              </div>

              <h3 className="mt-4 font-semibold text-white">
                No feedback found
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                No customer feedback matches your current filters. Try
                adjusting your search criteria.
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-violet-300 transition hover:bg-slate-800"
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            <>
              <FeedbackTable feedbacks={feedbacks} />

              {/* PAGINATION */}
              <div className="mt-6 flex flex-col gap-4 border-t border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Showing{" "}
                  <span className="font-medium text-slate-300">
                    {startRecord}–{endRecord}
                  </span>{" "}
                  of{" "}
                  <span className="font-medium text-slate-300">
                    {pagination.total.toLocaleString()}
                  </span>{" "}
                  records
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.page <= 1 || loading}
                    onClick={() =>
                      setPagination((prev) => ({
                        ...prev,
                        page: prev.page - 1,
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>

                  <span className="rounded-xl border border-violet-500/20 bg-violet-500/10 px-4 py-2.5 text-sm font-semibold text-violet-300">
                    {pagination.page} / {pagination.totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={
                      pagination.page >= pagination.totalPages || loading
                    }
                    onClick={() =>
                      setPagination((prev) => ({
                        ...prev,
                        page: prev.page + 1,
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
