import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { analyzeFeedback } from "@/lib/ai/analyzeFeedback";

const sampleFeedback = [
  {
    content: "Delivery arrived later than promised and tracking was not updated.",
    channel: "Simulated Web",
    customerLabel: "Demo Customer 1",
  },
  {
    content: "The application loads quickly and the checkout process is easy.",
    channel: "Simulated App",
    customerLabel: "Demo Customer 2",
  },
  {
    content: "Customer support took too long to respond to my complaint.",
    channel: "Simulated Email",
    customerLabel: "Demo Customer 3",
  },
  {
    content: "The latest update fixed the errors I was experiencing.",
    channel: "Simulated App",
    customerLabel: "Demo Customer 4",
  },
  {
    content: "The pricing is confusing and the subscription is too expensive.",
    channel: "Simulated Web",
    customerLabel: "Demo Customer 5",
  },
];


export async function POST() {
  try {
    const session = await auth();

    if (!session?.user?.workspaceId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (session.user.role === "VIEWER") {
      return NextResponse.json(
        { message: "Forbidden" },
        { status: 403 }
      );
    }

    const workspaceId = session.user.workspaceId;
    let imported = 0;
    let skipped = 0;

    for (const item of sampleFeedback) {
      try {
        let aiResult: {
          sentiment: "POS" | "NEG" | "NEU";
          score: number;
          summary: string;
          themes: { name: string; confidence: number }[];
        };

        try {
          aiResult = await analyzeFeedback(item.content);
        } catch (aiError) {
          console.error("AI ANALYSIS UNAVAILABLE:", aiError);

          const text = item.content.toLowerCase();
          const isNegative =
            /late|slow|problem|confusing|expensive|error|complaint|bad|poor|difficult/.test(text);
          const isPositive =
            /quickly|easy|fixed|excellent|great|good|helpful|satisfied/.test(text);

          aiResult = {
            sentiment: isNegative ? "NEG" : isPositive ? "POS" : "NEU",
            score: isNegative ? -0.5 : isPositive ? 0.5 : 0,
            summary: "Temporary rule-based analysis; AI service unavailable.",
            themes: [
              {
                name: "general feedback",
                confidence: 0.5,
              },
            ],
          };
        }

        const feedback = await prisma.feedback.create({
          data: {
            content: item.content,
            channel: item.channel,
            customerLabel: item.customerLabel,
            workspaceId,
            sentiment: aiResult.sentiment,
            sentimentScore: aiResult.score,
            aiSummary: aiResult.summary,
          },
        });

        for (const themeItem of aiResult.themes ?? []) {
          const theme = await prisma.theme.upsert({
            where: {
              workspaceId_name: {
                workspaceId,
                name: themeItem.name,
              },
            },
            update: {},
            create: {
              workspaceId,
              name: themeItem.name,
            },
          });

          await prisma.feedbackTheme.create({
            data: {
              feedbackId: feedback.id,
              themeId: theme.id,
              confidence: themeItem.confidence,
            },
          });
        }

        imported++;
      } catch (error) {
        console.error("SIMULATED FEEDBACK IMPORT ERROR:", error);
        skipped++;
      }
    }

    return NextResponse.json({
      success: true,
      message: "Simulated channel ingestion completed",
      imported,
      skipped,
      total: sampleFeedback.length,
    });
  } catch (error) {
    console.error("SIMULATED INGESTION ERROR:", error);

    return NextResponse.json(
      { message: "Failed to ingest simulated feedback" },
      { status: 500 }
    );
  }
}