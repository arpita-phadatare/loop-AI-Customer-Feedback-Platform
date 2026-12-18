
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  TrendingUp,
  TrendingDown,
  MessageSquare,
  RefreshCw,
  Download,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  MinusCircle,
  BarChart3,
  Target,
} from "lucide-react";
import { jsPDF } from "jspdf";

interface Feedback {
  id: string;
  content: string;
  sentiment: "POS" | "NEG" | "NEU";
  sentimentScore: number;
  themes: {
    name: string;
  }[];
  createdAt: string;
}

export default function ReportsPage() {
  const [data, setData] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  async function fetchReportData() {
    try {
      setLoading(true);

      const res = await fetch("/api/dashboard/ai-insights");

      if (!res.ok) {
        throw new Error(`Failed to fetch report: ${res.status}`);
      }

      const result = await res.json();
      setData(Array.isArray(result) ? result : []);
    } catch (error) {
      console.error("REPORT ERROR:", error);
      setData([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReportData();
  }, []);

  const positive = useMemo(
    () => data.filter((item) => item.sentiment === "POS").length,
    [data]
  );

  const negative = useMemo(
    () => data.filter((item) => item.sentiment === "NEG").length,
    [data]
  );

  const neutral = useMemo(
    () => data.filter((item) => item.sentiment === "NEU").length,
    [data]
  );

  const topThemes = useMemo(() => {
    const themeMap: Record<string, number> = {};

    data.forEach((feedback) => {
      feedback.themes.forEach((theme) => {
        themeMap[theme.name] = (themeMap[theme.name] || 0) + 1;
      });
    });

    return Object.entries(themeMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [data]);

  const negativeFeedback = useMemo(
    () => data.filter((item) => item.sentiment === "NEG").slice(0, 5),
    [data]
  );

  const positiveFeedback = useMemo(
    () => data.filter((item) => item.sentiment === "POS").slice(0, 5),
    [data]
  );

  // Generate and download actual PDF
  function exportPDF() {
    if (data.length === 0) {
      alert("No feedback data available to export.");
      return;
    }

    try {
      setExporting(true);

      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      const margin = 18;
      const contentWidth = pageWidth - margin * 2;
      let y = 20;

      const addPageIfNeeded = (requiredHeight: number) => {
        if (y + requiredHeight > pageHeight - 20) {
          doc.addPage();
          y = 20;
        }
      };

      const addSectionTitle = (title: string) => {
        addPageIfNeeded(18);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(13);
        doc.setTextColor(35, 65, 110);
        doc.text(title, margin, y);

        y += 9;

        doc.setDrawColor(210, 220, 235);
        doc.line(margin, y, pageWidth - margin, y);

        y += 7;
      };

      const addParagraph = (
        text: string,
        options?: {
          fontSize?: number;
          color?: [number, number, number];
          bold?: boolean;
        }
      ) => {
        const fontSize = options?.fontSize ?? 10;
        const color = options?.color ?? [65, 65, 65];

        doc.setFont(
          "helvetica",
          options?.bold ? "bold" : "normal"
        );

        doc.setFontSize(fontSize);
        doc.setTextColor(color[0], color[1], color[2]);

        const lines = doc.splitTextToSize(text, contentWidth);
        const lineHeight = fontSize * 0.48;
        const totalHeight = lines.length * lineHeight + 3;

        addPageIfNeeded(totalHeight);

        doc.text(lines, margin, y);
        y += totalHeight;
      };

      const addFeedbackItem = (
        item: Feedback,
        index: number,
        sentimentLabel: string
      ) => {
        const date = new Date(item.createdAt).toLocaleDateString(
          "en-IN"
        );

        addParagraph(
          `${index + 1}. ${sentimentLabel} | ${date}`,
          {
            fontSize: 9,
            color: [45, 90, 150],
            bold: true,
          }
        );

        addParagraph(item.content || "No feedback content.");

        if (item.themes.length > 0) {
          addParagraph(
            `Themes: ${item.themes.map((theme) => theme.name).join(", ")}`,
            {
              fontSize: 9,
              color: [100, 100, 100],
            }
          );
        }

        y += 3;
      };

      // Report Header
      doc.setFillColor(20, 40, 75);
      doc.rect(0, 0, pageWidth, 48, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.text("VOICE OF CUSTOMER", margin, 22);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(
        "AI Customer Feedback Intelligence Report",
        margin,
        31
      );

      doc.setFontSize(9);
      doc.text(
        `Generated: ${new Date().toLocaleString("en-IN")}`,
        margin,
        40
      );

      y = 60;

      // Executive Summary
      addSectionTitle("1. Executive Summary");

      addParagraph(
        `This report summarizes ${data.length} customer feedback responses from the current workspace.`
      );

      let sentimentSummary = "";

      if (positive > negative) {
        sentimentSummary =
          "Positive feedback currently exceeds negative feedback.";
      } else if (negative > positive) {
        sentimentSummary =
          "Negative feedback currently exceeds positive feedback and may require attention.";
      } else {
        sentimentSummary =
          "Positive and negative feedback are currently at similar levels.";
      }

      addParagraph(sentimentSummary);

      y += 3;

      // Sentiment Overview
      addSectionTitle("2. Customer Sentiment Overview");

      const total = data.length;

      const sentimentRows = [
        ["Total Feedback", total],
        [
          "Positive",
          `${positive} (${((positive / total) * 100).toFixed(1)}%)`,
        ],
        [
          "Negative",
          `${negative} (${((negative / total) * 100).toFixed(1)}%)`,
        ],
        [
          "Neutral",
          `${neutral} (${((neutral / total) * 100).toFixed(1)}%)`,
        ],
      ];

      sentimentRows.forEach(([label, value]) => {
        addParagraph(`${label}: ${value}`, {
          fontSize: 10,
          color: [55, 55, 55],
        });
      });

      y += 3;

      // Top Themes
      addSectionTitle("3. Top Customer Themes");

      if (topThemes.length === 0) {
        addParagraph("No customer themes are available.");
      } else {
        topThemes.forEach(([theme, count], index) => {
          addParagraph(`${index + 1}. ${theme} — ${count} mentions`);
        });
      }

      y += 3;

      // Priority Area
      addSectionTitle("4. Priority Area");

      if (topThemes.length > 0) {
        addParagraph(
          `The most frequently mentioned theme is "${topThemes[0][0]}" with ${topThemes[0][1]} mentions. Review this area to identify possible customer experience improvements.`
        );
      } else {
        addParagraph("No dominant customer theme has been identified.");
      }

      y += 3;

      // Negative Feedback
      addSectionTitle("5. Customer Pain Points");

      if (negativeFeedback.length === 0) {
        addParagraph("No negative feedback is available.");
      } else {
        negativeFeedback.forEach((item, index) => {
          addFeedbackItem(item, index, "NEGATIVE");
        });
      }

      y += 3;

      // Positive Feedback
      addSectionTitle("6. What Customers Like");

      if (positiveFeedback.length === 0) {
        addParagraph("No positive feedback is available.");
      } else {
        positiveFeedback.forEach((item, index) => {
          addFeedbackItem(item, index, "POSITIVE");
        });
      }

      // Footer and page numbers
      const pageCount = doc.getNumberOfPages();

      for (let page = 1; page <= pageCount; page++) {
        doc.setPage(page);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(130, 130, 130);

        doc.text(
          "LOOP - AI Customer Feedback Intelligence Platform",
          margin,
          pageHeight - 10
        );

        doc.text(
          `Page ${page} of ${pageCount}`,
          pageWidth - margin,
          pageHeight - 10,
          { align: "right" }
        );
      }

      const fileDate = new Date().toISOString().slice(0, 10);

      doc.save(`LOOP_Voice_of_Customer_Report_${fileDate}.pdf`);
    } catch (error) {
      console.error("PDF EXPORT ERROR:", error);
      alert("Unable to generate PDF. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  const total = data.length;

  const positivePercent =
    total > 0 ? (positive / total) * 100 : 0;

  const negativePercent =
    total > 0 ? (negative / total) * 100 : 0;

  const neutralPercent =
    total > 0 ? (neutral / total) * 100 : 0;

  return (
    <main className="mx-auto w-full max-w-[1400px] space-y-7 pb-8">

      {/* HEADER */}

      <section className="relative overflow-hidden rounded-2xl border border-violet-400/20 bg-gradient-to-br from-[#171b3a] via-[#111c30] to-[#0d1628] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10">
                <FileText className="h-5 w-5 text-violet-300" />
              </div>

              <p className="text-xs font-bold tracking-[0.18em] text-violet-300">
                CUSTOMER INTELLIGENCE
              </p>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Voice of Customer
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
              A consolidated view of what your customers are saying.
              Understand sentiment, identify recurring themes and
              discover customer experience priorities.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={fetchReportData}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#111c30] px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-violet-400/40 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              Refresh Report
            </button>

            <button
              onClick={exportPDF}
              disabled={loading || exporting || data.length === 0}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download className="h-4 w-4" />
              {exporting ? "Generating PDF..." : "Export PDF"}
            </button>
          </div>
        </div>
      </section>

      {/* REPORT STATUS */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-violet-400" />
          <h2 className="text-sm font-semibold text-slate-200">
            Report Overview
          </h2>
        </div>

        <span className="rounded-full border border-slate-700 bg-[#0d1628] px-3 py-1.5 text-xs text-slate-400">
          {loading ? "Updating report..." : "Workspace feedback"}
        </span>
      </div>

      {/* KPI CARDS */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-slate-800 bg-[#0d1628] p-5 transition hover:border-slate-700">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-400">
              Total Feedback
            </p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10">
              <MessageSquare className="h-5 w-5 text-sky-300" />
            </div>
          </div>

          <p className="mt-5 text-3xl font-bold tabular-nums text-white">
            {loading ? "—" : data.length}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Customer responses analyzed
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-500/15 bg-[#0d1628] p-5 transition hover:border-emerald-500/30">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-400">
              Positive Feedback
            </p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
              <TrendingUp className="h-5 w-5 text-emerald-300" />
            </div>
          </div>

          <p className="mt-5 text-3xl font-bold tabular-nums text-emerald-300">
            {loading ? "—" : positive}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            {loading ? " " : `${positivePercent.toFixed(1)}% of total feedback`}
          </p>
        </div>

        <div className="rounded-2xl border border-rose-500/15 bg-[#0d1628] p-5 transition hover:border-rose-500/30">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-400">
              Negative Feedback
            </p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10">
              <TrendingDown className="h-5 w-5 text-rose-300" />
            </div>
          </div>

          <p className="mt-5 text-3xl font-bold tabular-nums text-rose-300">
            {loading ? "—" : negative}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            {loading ? " " : `${negativePercent.toFixed(1)}% of total feedback`}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/15 bg-[#0d1628] p-5 transition hover:border-amber-500/30">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-400">
              Neutral Feedback
            </p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10">
              <MinusCircle className="h-5 w-5 text-amber-300" />
            </div>
          </div>

          <p className="mt-5 text-3xl font-bold tabular-nums text-amber-300">
            {loading ? "—" : neutral}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            {loading ? " " : `${neutralPercent.toFixed(1)}% of total feedback`}
          </p>
        </div>
      </section>

      {/* SENTIMENT DISTRIBUTION */}

      <section className="rounded-2xl border border-slate-800 bg-[#0d1628] p-5 sm:p-6">
        <div className="mb-6">
          <h2 className="text-base font-semibold text-white">
            Customer Sentiment Distribution
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Breakdown of positive, negative and neutral responses.
          </p>
        </div>

        {loading ? (
          <div className="h-3 animate-pulse rounded-full bg-slate-800" />
        ) : total === 0 ? (
          <p className="text-sm text-slate-500">
            No feedback data available.
          </p>
        ) : (
          <>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-emerald-400 transition-all"
                style={{ width: `${positivePercent}%` }}
              />
              <div
                className="h-full bg-rose-400 transition-all"
                style={{ width: `${negativePercent}%` }}
              />
              <div
                className="h-full bg-amber-400 transition-all"
                style={{ width: `${neutralPercent}%` }}
              />
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
                <div>
                  <p className="text-xs text-slate-400">Positive</p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {positive}{" "}
                    <span className="font-normal text-slate-500">
                      ({positivePercent.toFixed(1)}%)
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full bg-rose-400" />
                <div>
                  <p className="text-xs text-slate-400">Negative</p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {negative}{" "}
                    <span className="font-normal text-slate-500">
                      ({negativePercent.toFixed(1)}%)
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <div>
                  <p className="text-xs text-slate-400">Neutral</p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {neutral}{" "}
                    <span className="font-normal text-slate-500">
                      ({neutralPercent.toFixed(1)}%)
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      {/* THEMES AND EXECUTIVE SUMMARY */}

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* TOP THEMES */}

        <div className="rounded-2xl border border-slate-800 bg-[#0d1628] p-5 sm:p-6">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                Top Customer Themes
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Topics appearing most frequently in feedback.
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
              <BarChart3 className="h-5 w-5 text-violet-300" />
            </div>
          </div>

          <div className="space-y-5">
            {loading ? (
              <div className="space-y-5">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div key={item} className="animate-pulse">
                    <div className="mb-2 h-3 w-1/2 rounded bg-slate-800" />
                    <div className="h-2 rounded-full bg-slate-800" />
                  </div>
                ))}
              </div>
            ) : topThemes.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No themes available yet.
              </p>
            ) : (
              topThemes.map(([theme, count], index) => (
                <div key={theme}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm text-slate-300">
                      <span className="mr-2 text-xs text-slate-500">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {theme}
                    </span>

                    <span className="text-sm font-semibold tabular-nums text-violet-300">
                      {count}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-400 transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          (count / topThemes[0][1]) * 100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* EXECUTIVE SUMMARY */}

        <div className="rounded-2xl border border-slate-800 bg-[#0d1628] p-5 sm:p-6">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                Executive Summary
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Quick overview for decision-making.
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10">
              <Sparkles className="h-5 w-5 text-sky-300" />
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-800 bg-[#080f1e] p-4">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-violet-300" />
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Customer Sentiment
                </p>
              </div>

              <p className="mt-3 text-sm leading-7 text-slate-300">
                {data.length === 0
                  ? "There is not enough feedback to generate a summary."
                  : negative > positive
                  ? "Negative feedback currently outweighs positive feedback, indicating areas that may require immediate attention."
                  : positive > negative
                  ? "Positive feedback currently outweighs negative feedback, indicating an overall favorable customer response."
                  : "Customer sentiment is currently mixed, with positive and negative feedback at similar levels."}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#080f1e] p-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-300" />
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Priority Area
                </p>
              </div>

              <p className="mt-3 text-sm leading-7 text-slate-300">
                {topThemes.length > 0
                  ? `The most frequently mentioned theme is "${topThemes[0][0]}". This should be reviewed as a potential priority area.`
                  : "No dominant theme has been identified yet."}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#080f1e] p-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Report Coverage
                </p>
              </div>

              <p className="mt-3 text-sm leading-7 text-slate-300">
                {loading
                  ? "Loading workspace feedback..."
                  : `${data.length} feedback responses are included in this report overview.`}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER VOICE */}

      <section>
        <div className="mb-5">
          <h2 className="text-base font-semibold text-white">
            Customer Voice
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Recent customer responses from both sides of the experience.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

          {/* NEGATIVE FEEDBACK */}

          <div className="rounded-2xl border border-rose-500/15 bg-[#0d1628] p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-rose-300" />
                  <h3 className="text-base font-semibold text-rose-200">
                    Customer Pain Points
                  </h3>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Recent negative feedback requiring attention.
                </p>
              </div>

              <span className="rounded-full border border-rose-500/20 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-300">
                {loading ? "—" : negativeFeedback.length}
              </span>
            </div>

            <div className="space-y-3">
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="h-20 animate-pulse rounded-xl bg-slate-800/60"
                    />
                  ))}
                </div>
              ) : negativeFeedback.length === 0 ? (
                <p className="rounded-xl border border-slate-800 bg-[#080f1e] p-5 text-sm text-slate-500">
                  No negative feedback available.
                </p>
              ) : (
                negativeFeedback.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-800 bg-[#080f1e] p-4 transition hover:border-rose-500/20"
                  >
                    <p className="break-words text-sm leading-6 text-slate-300">
                      {item.content}
                    </p>

                    {item.themes.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {item.themes.map((theme) => (
                          <span
                            key={theme.name}
                            className="rounded-full border border-rose-500/20 bg-rose-500/5 px-2.5 py-1 text-xs text-rose-300"
                          >
                            {theme.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* POSITIVE FEEDBACK */}

          <div className="rounded-2xl border border-emerald-500/15 bg-[#0d1628] p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-emerald-300" />
                  <h3 className="text-base font-semibold text-emerald-200">
                    What Customers Like
                  </h3>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Recent positive customer feedback.
                </p>
              </div>

              <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                {loading ? "—" : positiveFeedback.length}
              </span>
            </div>

            <div className="space-y-3">
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="h-20 animate-pulse rounded-xl bg-slate-800/60"
                    />
                  ))}
                </div>
              ) : positiveFeedback.length === 0 ? (
                <p className="rounded-xl border border-slate-800 bg-[#080f1e] p-5 text-sm text-slate-500">
                  No positive feedback available.
                </p>
              ) : (
                positiveFeedback.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-800 bg-[#080f1e] p-4 transition hover:border-emerald-500/20"
                  >
                    <p className="break-words text-sm leading-6 text-slate-300">
                      {item.content}
                    </p>

                    {item.themes.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {item.themes.map((theme) => (
                          <span
                            key={theme.name}
                            className="rounded-full border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-1 text-xs text-emerald-300"
                          >
                            {theme.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="border-t border-slate-800 pt-5">
        <p className="text-center text-xs text-slate-500">
          Voice of Customer Report · Generated from workspace feedback
        </p>
      </footer>
    </main>
  );
}
