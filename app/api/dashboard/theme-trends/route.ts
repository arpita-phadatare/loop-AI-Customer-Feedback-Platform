import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

interface TrendPoint {
  date: string;
  count: number;
}

interface ThemeTrend {
  id: string;
  name: string;
  total: number;
  currentPeriod: number;
  previousPeriod: number;
  changePercent: number;
  isSpike: boolean;
  trend: TrendPoint[];
}

export async function GET(request: Request) {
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

    const { searchParams } = new URL(request.url);

    const daysParam = Number(searchParams.get("days") ?? "30");

    const days =
      Number.isFinite(daysParam) && daysParam > 0
        ? Math.min(Math.floor(daysParam), 90)
        : 30;

    const now = new Date();

    const currentStart = new Date(now);
    currentStart.setDate(currentStart.getDate() - days);

    const previousStart = new Date(currentStart);
    previousStart.setDate(previousStart.getDate() - days);


const feedbackThemes = await prisma.feedbackTheme.findMany({
  where: {
    feedback: {
      workspaceId,
      createdAt: {
        gte: previousStart,
        lte: now,
      },
    },
  },
  select: {
    themeId: true,
    theme: {
      select: {
        id: true,
        name: true,
      },
    },
    feedback: {
      select: {
        createdAt: true,
        sentiment: true,
      },
    },
  },
  orderBy: {
    feedback: {
      createdAt: "asc",
    },
  },
});


const themeMap = new Map<
  string,
  {
    id: string;
    name: string;
    currentPeriod: number;
    previousPeriod: number;
    total: number;
    currentNegative: number;
    currentPositive: number;
    currentNeutral: number;
    trendMap: Map<string, number>;
  }
>();

feedbackThemes.forEach((item) => {
  const themeId = item.themeId;
  const createdAt = item.feedback.createdAt;
  const sentiment = item.feedback.sentiment;

  if (!themeMap.has(themeId)) {
    themeMap.set(themeId, {
      id: item.theme.id,
      name: item.theme.name,
      currentPeriod: 0,
      previousPeriod: 0,
      total: 0,
      currentNegative: 0,
      currentPositive: 0,
      currentNeutral: 0,
      trendMap: new Map<string, number>(),
    });
  }

  const themeData = themeMap.get(themeId);

  if (!themeData) {
    return;
  }

  themeData.total += 1;

  if (createdAt >= currentStart) {
    themeData.currentPeriod += 1;

    if (sentiment === "NEG") {
      themeData.currentNegative += 1;
    } else if (sentiment === "POS") {
      themeData.currentPositive += 1;
    } else if (sentiment === "NEU") {
      themeData.currentNeutral += 1;
    }

    const date = createdAt.toISOString().split("T")[0];

    themeData.trendMap.set(
      date,
      (themeData.trendMap.get(date) ?? 0) + 1
    );
  } else {
    themeData.previousPeriod += 1;
  }
});


    const result: ThemeTrend[] = Array.from(themeMap.values())
      .map((theme) => {
        const changePercent =
          theme.previousPeriod === 0
            ? theme.currentPeriod > 0
              ? 100
              : 0
            : Math.round(
                ((theme.currentPeriod - theme.previousPeriod) /
                  theme.previousPeriod) *
                  100
              );


        const isSpike =
          theme.previousPeriod > 0 &&
          theme.currentPeriod >= theme.previousPeriod * 1.5;

        const isEmerging =
          theme.previousPeriod === 0 &&
          theme.currentPeriod >= 3;

        const trendDirection =
          changePercent >= 20
            ? "UP"
            : changePercent <= -20
              ? "DOWN"
              : "STABLE";


        const negativeRate =
          theme.currentPeriod > 0
            ? Math.round(
                (theme.currentNegative / theme.currentPeriod) * 100
              )
            : 0;

        const positiveRate =
          theme.currentPeriod > 0
            ? Math.round(
                (theme.currentPositive / theme.currentPeriod) * 100
              )
            : 0;

        const severity =
          theme.currentNegative >= 3 && negativeRate >= 60
            ? "HIGH"
            : (theme.currentNegative >= 2 && negativeRate >= 40) ||
                isSpike ||
                isEmerging
              ? "MEDIUM"
              : "LOW";

        let insight = "Feedback volume and sentiment are relatively stable.";

        if (theme.currentNegative >= 3 && negativeRate >= 60) {
          insight =
            "High negative feedback detected. Investigate customer pain points and take corrective action.";
        } else if (isEmerging) {
          insight =
            "New emerging theme detected. Monitor customer feedback closely.";
        } else if (isSpike && negativeRate >= 40) {
          insight =
            "Feedback volume and negative sentiment are increasing. Investigate the root cause.";
        } else if (isSpike) {
          insight =
            "Feedback volume has increased significantly. Monitor this theme.";
        } else if (negativeRate >= 40 && theme.currentNegative >= 2) {
          insight =
            "A significant share of feedback is negative. Review customer complaints.";
        } else if (trendDirection === "UP") {
          insight =
            "Feedback volume is increasing. Monitor this theme.";
        } else if (trendDirection === "DOWN") {
          insight =
            "Feedback volume is decreasing compared with the previous period.";
        }


        const trend: TrendPoint[] = Array.from(
          theme.trendMap.entries()
        )
          .map(([date, count]) => ({
            date,
            count,
          }))
          .sort((a, b) => a.date.localeCompare(b.date));


        return {
          id: theme.id,
          name: theme.name,
          total: theme.total,
          currentPeriod: theme.currentPeriod,
          previousPeriod: theme.previousPeriod,
          changePercent,
          isSpike,
          isEmerging,
          trendDirection,
          severity,
          insight,
          negativeRate,
          positiveRate,
          currentNegative: theme.currentNegative,
          currentPositive: theme.currentPositive,
          currentNeutral: theme.currentNeutral,
          trend,
        };


      })
      .sort((a, b) => b.currentPeriod - a.currentPeriod);

    return NextResponse.json({
      days,
      periodStart: currentStart.toISOString(),
      previousPeriodStart: previousStart.toISOString(),
      themes: result,
    });
  } catch (error) {
    console.error("THEME TRENDS API ERROR:", error);

    return NextResponse.json(
      {
        message: "Failed to fetch theme trends",
      },
      {
        status: 500,
      }
    );
  }
}
