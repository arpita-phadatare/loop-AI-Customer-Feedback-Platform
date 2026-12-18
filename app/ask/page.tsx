
"use client";

import { useState } from "react";
import {
  Sparkles,
  Send,
  MessageSquare,
  Lightbulb,
  RotateCcw,
  BrainCircuit,
  Database,
  ShieldCheck,
  ArrowUpRight,
  FileText,
} from "lucide-react";

const suggestedQuestions = [
  "What are the main problems customers are facing?",
  "What are customers most unhappy about?",
  "What do customers like about our product?",
  "What should we improve first?",
];

export default function AskLoopPage() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [sources, setSources] = useState<
    {
      id: string;
      content: string;
      channel: string;
      sentiment: string;
      createdAt: string;
    }[]
  >([]);

  async function handleAsk() {
    if (!question.trim() || loading) return;

    setLoading(true);
    setAnswer("");
    setError("");

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: question.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to get answer");
      }

      setAnswer(data.answer);
      setSources(Array.isArray(data.sources) ? data.sources : []);
    } catch (err) {
      console.error(err);
      setError("Unable to get an answer. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSuggestedQuestion(value: string) {
    setQuestion(value);
    setAnswer("");
    setError("");
  }

  function handleReset() {
    setQuestion("");
    setAnswer("");
    setError("");
  }

  return (
    <main className="mx-auto w-full max-w-[1200px] space-y-7 pb-8">

      {/* HEADER */}

      <section className="relative overflow-hidden rounded-2xl border border-violet-400/20 bg-gradient-to-br from-[#171b3a] via-[#111c30] to-[#0d1628] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-400/30 bg-violet-500/15 shadow-lg shadow-violet-950/30">
              <Sparkles className="h-6 w-6 text-violet-300" />
            </div>

            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-violet-300">
                AI CUSTOMER INTELLIGENCE
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Powered by your customer feedback
              </p>
            </div>

            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              AI Assistant
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ask <span className="text-violet-300">LOOP</span>
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Your customer feedback, understood. Ask questions and uncover
            actionable insights using AI-powered analysis of your workspace
            feedback.
          </p>

          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.04] p-3">
              <BrainCircuit className="h-5 w-5 shrink-0 text-violet-300" />
              <div>
                <p className="text-xs font-medium text-slate-200">
                  AI Insights
                </p>
                <p className="text-[11px] text-slate-500">
                  Intelligent answers
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.04] p-3">
              <Database className="h-5 w-5 shrink-0 text-sky-300" />
              <div>
                <p className="text-xs font-medium text-slate-200">
                  Workspace Data
                </p>
                <p className="text-[11px] text-slate-500">
                  Feedback-based responses
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.04] p-3">
              <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-300" />
              <div>
                <p className="text-xs font-medium text-slate-200">
                  Source-backed
                </p>
                <p className="text-[11px] text-slate-500">
                  Supporting feedback
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUESTION INPUT */}

      <section className="rounded-2xl border border-slate-800/80 bg-[#0d1628] p-5 shadow-xl shadow-black/10 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10">
              <MessageSquare className="h-4 w-4 text-violet-300" />
            </div>

            <label
              htmlFor="question"
              className="text-sm font-semibold text-slate-200"
            >
              Ask a question
            </label>
          </div>

          <span
            className={`text-xs ${
              question.length >= 480
                ? "text-amber-400"
                : "text-slate-500"
            }`}
          >
            {question.length}/500
          </span>
        </div>

        <textarea
          id="question"
          value={question}
          maxLength={500}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleAsk();
            }
          }}
          placeholder="What would you like to know about your customers?"
          className="min-h-[150px] w-full resize-y rounded-xl border border-slate-700/70 bg-[#080f1e] px-4 py-4 text-sm leading-7 text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
        />

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-slate-500">
            Press Enter to ask · Shift + Enter for a new line
          </p>

          <button
            onClick={handleAsk}
            disabled={loading || !question.trim()}
            className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Thinking...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Ask LOOP
              </>
            )}
          </button>
        </div>
      </section>

      {/* SUGGESTED QUESTIONS */}

      {!answer && !loading && !error && (
        <section>
          <div className="mb-4 flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-200">
              Suggested questions
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {suggestedQuestions.map((item) => (
              <button
                key={item}
                onClick={() => handleSuggestedQuestion(item)}
                className="group flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0d1628] px-4 py-4 text-left text-sm leading-6 text-slate-400 transition hover:border-violet-500/40 hover:bg-[#111c30] hover:text-white"
              >
                <span>{item}</span>

                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-300" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* LOADING */}

      {loading && (
        <section className="rounded-2xl border border-violet-400/20 bg-[#0d1628] p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-500/10">
              <Sparkles className="h-6 w-6 animate-pulse text-violet-300" />
            </div>

            <div>
              <p className="text-sm font-semibold text-white">
                LOOP is thinking...
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Analyzing your customer feedback and preparing insights.
              </p>
            </div>
          </div>

          <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-violet-500" />
          </div>
        </section>
      )}

      {/* ERROR */}

      {error && (
        <section className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-rose-300">
                Something went wrong
              </p>
              <p className="mt-1 text-xs text-rose-300/70">
                {error}
              </p>
            </div>

            <button
              onClick={handleAsk}
              disabled={loading || !question.trim()}
              className="w-fit rounded-lg border border-rose-400/20 px-4 py-2.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-40"
            >
              Try again
            </button>
          </div>
        </section>
      )}

      {/* ANSWER */}

      {answer && !loading && (
        <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#0d1628] shadow-xl shadow-black/10">

          {/* ANSWER HEADER */}

          <div className="flex flex-col gap-4 border-b border-slate-800 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-lg font-bold text-white shadow-lg shadow-violet-950/30">
                L
              </div>

              <div>
                <h2 className="text-sm font-semibold text-white">
                  LOOP&apos;s Answer
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Based on your customer feedback
                </p>
              </div>
            </div>

            <button
              onClick={handleReset}
              className="flex w-fit items-center gap-2 rounded-lg border border-slate-700 px-3 py-2.5 text-xs font-medium text-slate-400 transition hover:border-violet-500/40 hover:bg-violet-500/5 hover:text-violet-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New question
            </button>
          </div>

          {/* ANSWER CONTENT */}

          <div className="px-5 py-6 sm:px-7 sm:py-8">
            <div className="mb-4 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-400" />
              <span className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                AI Response
              </span>
            </div>

            <div className="whitespace-pre-wrap break-words text-sm leading-8 text-slate-300 sm:text-base">
              {answer}
            </div>
          </div>

          {/* SOURCE FEEDBACK */}

          {sources.length > 0 && (
            <div className="border-t border-slate-800 bg-[#0a1221]/60 px-5 py-6 sm:px-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-violet-400" />
                  <h3 className="text-sm font-semibold text-white">
                    Source Feedback
                  </h3>
                </div>

                <span className="rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
                  {sources.length} sources
                </span>
              </div>

              <div className="space-y-3">
                {sources.map((source) => (
                  <div
                    key={source.id}
                    className="rounded-xl border border-slate-800 bg-[#111c30]/70 p-4 transition hover:border-slate-700"
                  >
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          source.sentiment === "POS"
                            ? "bg-emerald-500/10 text-emerald-300"
                            : source.sentiment === "NEG"
                              ? "bg-rose-500/10 text-rose-300"
                              : "bg-amber-500/10 text-amber-300"
                        }`}
                      >
                        {source.sentiment}
                      </span>

                      <span className="rounded-full border border-slate-700 px-2.5 py-1 text-xs text-slate-400">
                        {source.channel}
                      </span>

                      <span className="ml-auto text-xs text-slate-500">
                        {new Date(source.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <p className="break-words text-sm leading-6 text-slate-300">
                      {source.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* EMPTY STATE */}

      {!answer && !loading && !error && (
        <div className="border-t border-slate-800/80 pt-6 text-center">
          <p className="text-xs leading-6 text-slate-500">
            LOOP answers questions using the customer feedback available
            in your workspace.
          </p>
        </div>
      )}
    </main>
  );
}
