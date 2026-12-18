
"use client";

import { useEffect, useState } from "react";

interface Theme {
  name: string;
}

interface Feedback {
  id: string;
  customerLabel?: string;
  content: string;
  sentiment: string;
  status: string;
  createdAt: string;
  themes?: Theme[];
}

interface FeedbackTableProps {
  feedbacks: Feedback[];
}

const statuses = ["NEW", "REVIEWED", "ACTIONED"] as const;

export default function FeedbackTable({
  feedbacks,
}: FeedbackTableProps) {
const [isViewer, setIsViewer] = useState(false);

useEffect(() => {
  fetch("/api/auth/session")
    .then((response) => response.json())
    .then((session) => {
      setIsViewer(session?.user?.role === "VIEWER");
    })
    .catch(() => {
      setIsViewer(true);
    });
}, []);

  const [savingIds, setSavingIds] = useState<string[]>([]);
  const [messages, setMessages] = useState<Record<string, string>>({});
  const [localStatuses, setLocalStatuses] = useState<Record<string, string>>({});

const [deletingIds, setDeletingIds] = useState<string[]>([]);

async function deleteFeedback(feedback: Feedback) {
  if (isViewer || deletingIds.includes(feedback.id)) return;

  const confirmed = window.confirm(
    "Are you sure you want to delete this feedback?"
  );

  if (!confirmed) return;

  setDeletingIds((prev) => [...prev, feedback.id]);

  try {
    const response = await fetch(`/api/feedback/${feedback.id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Failed to delete feedback");
    }

    alert("Feedback deleted successfully.");
    window.location.reload();
  } catch (error) {
    alert(error instanceof Error ? error.message : "Delete failed");
  } finally {
    setDeletingIds((prev) =>
      prev.filter((id) => id !== feedback.id)
    );
  }
}

  function sentimentBadge(sentiment: string) {
    if (sentiment === "POS") {
      return <span className="px-3 py-1 rounded-full text-xs border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">Positive</span>;
    }

    if (sentiment === "NEG") {
      return <span className="px-3 py-1 rounded-full text-xs border border-rose-500/20 bg-rose-500/10 text-rose-400">Negative</span>;
    }

    return <span className="px-3 py-1 rounded-full text-xs border border-amber-500/20 bg-amber-500/10 text-amber-400">Neutral</span>;
  }

  async function updateStatus(feedback: Feedback, newStatus: string) {
    if (isViewer || savingIds.includes(feedback.id)) return;

    const previousStatus = localStatuses[feedback.id] ?? feedback.status;

    setLocalStatuses((prev) => ({ ...prev, [feedback.id]: newStatus }));
    setSavingIds((prev) => [...prev, feedback.id]);
    setMessages((prev) => ({ ...prev, [feedback.id]: "Saving..." }));

    try {
      const response = await fetch(`/api/feedback/${feedback.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || `Update failed (${response.status})`);
      }

      setMessages((prev) => ({ ...prev, [feedback.id]: "Saved" }));
      window.setTimeout(() => {
        setMessages((prev) => {
          const next = { ...prev };
          delete next[feedback.id];
          return next;
        });
      }, 2500);
    } catch (error) {
      setLocalStatuses((prev) => ({ ...prev, [feedback.id]: previousStatus }));
      setMessages((prev) => ({
        ...prev,
        [feedback.id]: error instanceof Error ? error.message : "Could not save status",
      }));
    } finally {
      setSavingIds((prev) => prev.filter((id) => id !== feedback.id));
    }
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/65">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-slate-800 bg-slate-800/40 text-left">
            <th className="px-4 py-3 text-sm font-semibold text-slate-200">Customer</th>
            <th className="px-4 py-3 text-sm font-semibold text-slate-200">Feedback</th>
            <th className="px-4 py-3 text-sm font-semibold text-slate-200">Sentiment</th>
            <th className="px-4 py-3 text-sm font-semibold text-slate-200">Theme</th>
            <th className="px-4 py-3 text-sm font-semibold text-slate-200">Status</th>
            <th className="px-4 py-3 text-sm font-semibold text-slate-200">Date</th>
            <th className="px-4 py-3 text-sm font-semibold text-slate-200">Action</th>
          </tr>
        </thead>

        <tbody>
          {feedbacks.length === 0 ? (
            <tr>
              <td colSpan={7} className="py-10 text-center text-slate-400">
                No feedback found.
              </td>
            </tr>
          ) : (
            feedbacks.map((feedback) => {
              const currentStatus = localStatuses[feedback.id] ?? feedback.status;
              const saving = savingIds.includes(feedback.id);

              return (
                <tr
                  key={feedback.id}
                  onClick={() => {
                    window.location.href = `/dashboard/inbox/${feedback.id}`;
                  }}
                  className="border-b border-slate-800/80 bg-slate-900/70 transition-colors cursor-pointer hover:bg-slate-800/60"
                >
                  <td className="px-4 py-4 text-white">
                    {feedback.customerLabel || "Anonymous"}
                  </td>

                  <td className="max-w-sm px-4 py-4 text-slate-300">
                    <p className="line-clamp-2">{feedback.content}</p>
                  </td>

                  <td className="px-4 py-4">
                    {sentimentBadge(feedback.sentiment)}
                  </td>

                  <td className="px-4 py-4 text-slate-300">
                    {feedback.themes?.length
                      ? feedback.themes.map((theme) => theme.name).join(", ")
                      : "N/A"}
                  </td>

                  <td
                    className="px-4 py-4"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <select
                      aria-label={`Status for feedback ${feedback.id}`}
                      value={currentStatus}
                      disabled={isViewer || saving}
                      onChange={(event) => updateStatus(feedback, event.target.value)}
                      className="rounded-md border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status === "NEW"
                            ? "New"
                            : status === "REVIEWED"
                              ? "Reviewed"
                              : "Actioned"}
                        </option>
                      ))}
                    </select>

                    {messages[feedback.id] && (
                      <p className="mt-1 max-w-40 break-words text-xs text-slate-400">
                        {messages[feedback.id]}
                      </p>
                    )}
                  </td>

                  <td className="px-4 py-4 text-slate-300">
                    {new Date(feedback.createdAt).toLocaleDateString()}
                  </td>
                  <td
  className="px-4 py-4"
  onClick={(event) => event.stopPropagation()}
>
  {!isViewer && (
    <button
      type="button"
      disabled={deletingIds.includes(feedback.id)}
      onClick={() => deleteFeedback(feedback)}
      className="rounded-md border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-400 transition hover:bg-rose-500/20 disabled:opacity-50"
    >
      {deletingIds.includes(feedback.id) ? "Deleting..." : "Delete"}
    </button>
  )}
                </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}