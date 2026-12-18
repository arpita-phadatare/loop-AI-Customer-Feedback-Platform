
import { notFound } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MessageSquare,
  Sparkles,
  UserRound,
  Activity,
  Tag,
  ShieldCheck,
  FileText,
} from "lucide-react";

import EditFeedbackButton from "@/components/feedback/EditFeedbackButton";
import DeleteFeedbackButton from "@/components/feedback/DeleteFeedbackButton";
import { auth } from "@/auth";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

function getSentimentStyle(sentiment: string) {
  switch (sentiment) {
    case "POS":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";
    case "NEG":
      return "border-rose-500/20 bg-rose-500/10 text-rose-400";
    default:
      return "border-amber-500/20 bg-amber-500/10 text-amber-400";
  }
}

function getStatusStyle(status: string) {
  switch (status) {
    case "ACTIONED":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";
    case "REVIEWED":
      return "border-amber-500/20 bg-amber-500/10 text-amber-400";
    default:
      return "border-sky-500/20 bg-sky-500/10 text-sky-400";
  }
}

export default async function FeedbackDetails({ params }: Props) {
  const { id } = await params;

  const session = await auth();
  const userRole = session?.user?.role;

  if (!session) {
    notFound();
  }

  const cookieStore = await cookies();

  const res = await fetch(
    `http://localhost:3000/api/feedback/${id}`,
    {
      cache: "no-store",
      headers: {
        Cookie: cookieStore.toString(),
      },
    }
  );

  if (!res.ok) {
    notFound();
  }

  const data = await res.json();
  const feedback = data.data || data;

  if (!feedback) {
    notFound();
  }

  const formattedDate = feedback.createdAt
    ? new Date(feedback.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  const formattedTime = feedback.createdAt
    ? new Date(feedback.createdAt).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Not available";

  const canManageFeedback = userRole !== "VIEWER";

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-7 pb-8">

      {/* BACK NAVIGATION */}
      <Link
        href="/dashboard/inbox"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-violet-300"
      >
        <ArrowLeft size={16} />
        Back to Feedback Inbox
      </Link>

      {/* PAGE HEADER */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-violet-500/20 bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-300">
              Customer feedback
            </span>

            <span className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-400">
              ID: {feedback.id}
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Feedback Details
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Review customer feedback and understand AI-generated insights,
            sentiment and resolution status.
          </p>
        </div>

        {canManageFeedback && (
          <div className="flex flex-wrap items-center gap-3">
            <EditFeedbackButton
              id={feedback.id}
              content={feedback.content}
              status={feedback.status}
            />

            <DeleteFeedbackButton id={feedback.id} />
          </div>
        )}
      </section>

      {/* CUSTOMER OVERVIEW */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <div className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
            <UserRound size={20} />
          </div>

          <div className="min-w-0">
            <p className="text-xs text-slate-500">Customer</p>
            <p className="mt-1 truncate text-sm font-semibold text-white">
              {feedback.customerLabel || "Anonymous"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400">
            <CalendarDays size={20} />
          </div>

          <div>
            <p className="text-xs text-slate-500">Submitted on</p>
            <p className="mt-1 text-sm font-semibold text-white">
              {formattedDate}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900/65 p-5 sm:col-span-2 xl:col-span-1">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
            <Clock size={20} />
          </div>

          <div>
            <p className="text-xs text-slate-500">Submission time</p>
            <p className="mt-1 text-sm font-semibold text-white">
              {formattedTime}
            </p>
          </div>
        </div>

      </section>

      {/* MAIN CONTENT */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* LEFT COLUMN */}
        <div className="space-y-6 xl:col-span-2">

          {/* ORIGINAL FEEDBACK */}
          <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/65">

            <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-5 sm:px-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400">
                <MessageSquare size={17} />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-white">
                  Original Customer Feedback
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Customer-submitted message
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5 sm:p-6">
                <p className="whitespace-pre-wrap text-sm leading-8 text-slate-300">
                  {feedback.content}
                </p>
              </div>
            </div>

          </section>

          {/* AI SUMMARY */}
          <section className="overflow-hidden rounded-2xl border border-violet-500/20 bg-slate-900/65">

            <div className="flex items-center gap-3 border-b border-violet-500/10 px-5 py-5 sm:px-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                <Sparkles size={18} />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-white">
                  AI-Generated Summary
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Intelligence extracted from customer feedback
                </p>
              </div>

              <span className="ml-auto rounded-lg border border-violet-500/20 bg-violet-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                AI Insight
              </span>
            </div>

            <div className="p-5 sm:p-6">
              <div className="rounded-xl border border-violet-500/10 bg-violet-500/[0.04] p-5">
                <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
                  {feedback.aiSummary || "No AI summary available for this feedback."}
                </p>
              </div>
            </div>

          </section>

          {/* AI RATIONALE */}
          {feedback.aiRationale && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                  <Activity size={17} />
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-white">
                    AI Analysis Rationale
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Explanation behind the AI classification
                  </p>
                </div>
              </div>

              <p className="text-sm leading-7 text-slate-400">
                {feedback.aiRationale}
              </p>
            </section>
          )}

        </div>

        {/* RIGHT SIDEBAR */}
        <aside className="space-y-6">

          {/* CLASSIFICATION */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                <Activity size={17} />
              </div>

              <h2 className="text-sm font-semibold text-white">
                Classification
              </h2>
            </div>

            <div className="space-y-5">

              <div>
                <p className="mb-2 text-xs text-slate-500">
                  Customer sentiment
                </p>

                <span
                  className={`inline-flex rounded-lg border px-3 py-1.5 text-xs font-semibold ${getSentimentStyle(feedback.sentiment)}`}
                >
                  {feedback.sentiment === "POS"
                    ? "Positive"
                    : feedback.sentiment === "NEG"
                    ? "Negative"
                    : "Neutral"}
                </span>
              </div>

              <div className="border-t border-slate-800 pt-4">
                <p className="mb-2 text-xs text-slate-500">
                  Resolution status
                </p>

                <span
                  className={`inline-flex rounded-lg border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(feedback.status)}`}
                >
                  {feedback.status}
                </span>
              </div>

              {feedback.sentimentScore !== undefined &&
                feedback.sentimentScore !== null && (
                  <div className="border-t border-slate-800 pt-4">
                    <p className="mb-2 text-xs text-slate-500">
                      Sentiment score
                    </p>

                    <p className="text-2xl font-bold text-white">
                      {Number(feedback.sentimentScore).toFixed(2)}
                    </p>
                  </div>
                )}

            </div>
          </section>

          {/* FEEDBACK SOURCE */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400">
                <FileText size={17} />
              </div>

              <h2 className="text-sm font-semibold text-white">
                Feedback Source
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <p className="mb-1 text-xs text-slate-500">
                  Channel
                </p>
                <p className="text-sm font-medium text-slate-200">
                  {feedback.channel || "Not specified"}
                </p>
              </div>

              {feedback.featureArea && (
                <div className="border-t border-slate-800 pt-4">
                  <p className="mb-1 text-xs text-slate-500">
                    Feature area
                  </p>
                  <p className="text-sm font-medium text-slate-200">
                    {feedback.featureArea}
                  </p>
                </div>
              )}

              {feedback.sourceRef && (
                <div className="border-t border-slate-800 pt-4">
                  <p className="mb-1 text-xs text-slate-500">
                    Source reference
                  </p>
                  <p className="break-all text-sm text-slate-300">
                    {feedback.sourceRef}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* THEMES */}
          {feedback.themes && feedback.themes.length > 0 && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-500/10 text-fuchsia-400">
                  <Tag size={17} />
                </div>

                <h2 className="text-sm font-semibold text-white">
                  Identified Themes
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {feedback.themes.map(
                  (theme: { name: string }, index: number) => (
                    <span
                      key={`${theme.name}-${index}`}
                      className="rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-xs font-medium text-slate-300"
                    >
                      {theme.name}
                    </span>
                  )
                )}
              </div>
            </section>
          )}

          {/* ACCESS INFORMATION */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck
                size={18}
                className="mt-0.5 shrink-0 text-emerald-400"
              />

              <div>
                <h3 className="text-xs font-semibold text-slate-200">
                  Workspace access
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {userRole === "VIEWER"
                    ? "You have read-only access to this feedback."
                    : "You can manage this feedback according to your workspace role."}
                </p>
              </div>
            </div>
          </section>

        </aside>
      </div>
    </div>
  );
}
