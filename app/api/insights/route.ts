
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const workspaceId = session.user.workspaceId;

    if (!workspaceId) {
      return NextResponse.json(
        { message: "Workspace not found" },
        { status: 400 }
      );
    }

    const [themes, negativeFeedback] = await Promise.all([
      prisma.theme.findMany({
        where: { workspaceId },
        select: {
          id: true,
          name: true,
          color: true,
          feedback: {
            select: {
              confidence: true,
              feedback: {
                select: {
                  sentiment: true,
                  sentimentScore: true,
                },
              },
            },
          },
        },
      }),

      prisma.feedback.findMany({
        where: {
          workspaceId,
          sentiment: "NEG",
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 5,
        select: {
          id: true,
          content: true,
          aiSummary: true,
          channel: true,
          sentimentScore: true,
          createdAt: true,
        },
      }),
    ]);

    const themeAnalytics = themes
      .map((theme) => {
        let count = 0;
        let negativeCount = 0;
        let confidenceTotal = 0;
        let sentimentTotal = 0;

        for (const item of theme.feedback) {
          count += 1;
          confidenceTotal += item.confidence;

          sentimentTotal += Number(
            item.feedback.sentimentScore || 0
          );

          if (item.feedback.sentiment === "NEG") {
            negativeCount += 1;
          }
        }

        const averageConfidence =
          count > 0 ? confidenceTotal / count : 0;

        const averageSentiment =
          count > 0 ? sentimentTotal / count : 0;

        return {
          id: theme.id,
          name: theme.name,
          count,
          negativeCount,
          averageSentiment: Number(
            averageSentiment.toFixed(2)
          ),
          confidence: Number(
            averageConfidence.toFixed(2)
          ),
          color: theme.color,
        };
      })
      .filter((theme) => theme.count > 0)
      .sort((a, b) => {
        if (b.negativeCount !== a.negativeCount) {
          return b.negativeCount - a.negativeCount;
        }

        return b.count - a.count;
      });

    const recommendations = themeAnalytics
      .slice(0, 5)
      .map((theme) => {
        const themeName = theme.name.toLowerCase();

        let recommendation =
          "Monitor customer feedback around this topic.";

        if (themeName.includes("delivery")) {
          recommendation =
            "Review delivery performance and improve ETA communication.";
        } else if (themeName.includes("support")) {
          recommendation =
            "Review support response times and improve issue resolution.";
        } else if (themeName.includes("performance")) {
          recommendation =
            "Investigate performance bottlenecks and prioritize reliability improvements.";
        } else if (
          themeName.includes("interface") ||
          themeName.includes("ui")
        ) {
          recommendation =
            "Review the user experience and identify usability improvements.";
        } else if (themeName.includes("satisfaction")) {
          recommendation =
            "Identify the main causes of dissatisfaction and prioritize corrective actions.";
        } else if (themeName.includes("report")) {
          recommendation =
            "Review reporting workflows and improve clarity of business insights.";
        }

        let priority: "HIGH" | "MEDIUM" | "LOW" = "LOW";

        if (
          theme.negativeCount >= 2 ||
          theme.count >= 3 ||
          theme.averageSentiment <= -0.5
        ) {
          priority = "HIGH";
        } else if (
          theme.negativeCount >= 1 ||
          theme.count >= 2 ||
          theme.averageSentiment < 0
        ) {
          priority = "MEDIUM";
        }

        return {
          theme: theme.name,
          count: theme.count,
          negativeCount: theme.negativeCount,
          confidence: theme.confidence,
          averageSentiment: theme.averageSentiment,
          priority,
          recommendation,
        };
      });

    return NextResponse.json({
      success: true,
      themes: themeAnalytics,
      negativeFeedback,
      recommendations,
    });
  } catch (error) {
    console.error("INSIGHTS API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch insights",
      },
      { status: 500 }
    );
  }
}
