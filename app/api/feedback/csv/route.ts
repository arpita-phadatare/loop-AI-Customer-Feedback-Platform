import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { analyzeFeedback } from "@/lib/ai/analyzeFeedback";

export async function POST(req: Request) {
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
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { message: "CSV file is required" },
        { status: 400 }
      );
    }

    const text = await file.text();

    if (!text.trim()) {
      return NextResponse.json(
        { message: "CSV file is empty" },
        { status: 400 }
      );
    }

        const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length < 2) {
      return NextResponse.json(
        { message: "CSV must contain a header and at least one row" },
        { status: 400 }
      );
    }

    const parseCSVLine = (line: string) => {
      const values: string[] = [];
      let current = "";
      let insideQuotes = false;

      for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
          insideQuotes = !insideQuotes;
        } else if (char === "," && !insideQuotes) {
          values.push(current.trim());
          current = "";
        } else {
          current += char;
        }
      }

      values.push(current.trim());

      return values.map((value) =>
        value.replace(/^"(.*)"$/, "$1")
      );
    };

    const headers = parseCSVLine(lines[0]).map((header) =>
      header.trim().toLowerCase()
    );

    if (!headers.includes("content")) {
      return NextResponse.json(
        { message: "CSV must contain a content column" },
        { status: 400 }
      );
    }

    if (!headers.includes("channel")) {
      return NextResponse.json(
        { message: "CSV must contain a channel column" },
        { status: 400 }
      );
    }

    let imported = 0;
    let skipped = 0;

    for (const line of lines.slice(1)) {
      const values = parseCSVLine(line);

      const row: Record<string, string> = {};

      headers.forEach((header, index) => {
        row[header] = values[index] || "";
      });

      const content = row.content;
      const channel = row.channel;

      if (!content || !channel) {
        skipped++;
        continue;
      }
      const sourceRef = row.sourceref?.trim() || null;

// Skip duplicate feedback using its external ID
if (sourceRef) {
  const existingFeedback = await prisma.feedback.findFirst({
    where: {
      workspaceId,
      sourceRef,
    },
    select: {
      id: true,
    },
  });

  if (existingFeedback) {
    skipped++;
    continue;
  }
}

      try {
      let aiResult: Awaited<ReturnType<typeof analyzeFeedback>>;

try {
  aiResult = await analyzeFeedback(content);
} catch (error) {
  console.error("AI ANALYSIS FAILED; USING FALLBACK:", error);

  aiResult = {
  sentiment: "NEU",
  score: 0,
  summary: "AI analysis temporarily unavailable. Re-analysis required.",
  themes: [],
  featureArea: "Other",
  rationale: "AI analysis was unavailable; neutral fallback applied.",
};
}

        const feedback = await prisma.feedback.create({
          data: {
            content,
            channel,
            sourceRef,
            customerLabel: row.customerlabel || null,
            workspaceId,
            sentiment: aiResult.sentiment,
            sentimentScore: aiResult.score,
            aiSummary: aiResult.summary,
            featureArea: aiResult.featureArea,
            aiRationale: aiResult.rationale,
          },
        });

        if (aiResult.themes?.length) {
          for (const item of aiResult.themes) {
            const theme = await prisma.theme.upsert({
              where: {
                workspaceId_name: {
                  workspaceId,
                  name: item.name,
                },
              },
              update: {},
              create: {
                workspaceId,
                name: item.name,
              },
            });

            await prisma.feedbackTheme.create({
              data: {
                feedbackId: feedback.id,
                themeId: theme.id,
                confidence: item.confidence,
              },
            });
          }
        }

           imported++;
        } catch (error) {
  console.error("CSV ROW IMPORT ERROR:", error);
  skipped++;
}
    }

    return NextResponse.json({
      success: true,
      imported,
      skipped,
      total: lines.length - 1,
    });
  } catch (error) {
    console.error("CSV IMPORT ERROR:", error);

    return NextResponse.json(
      { message: "Failed to import CSV" },
      { status: 500 }
    );
  }
}