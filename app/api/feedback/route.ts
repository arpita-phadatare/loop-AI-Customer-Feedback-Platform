import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { analyzeFeedback } from "@/lib/ai/analyzeFeedback";
import { generateEmbedding } from "@/lib/ai/embeddings";
import { Prisma } from "@prisma/client";


// CREATE FEEDBACK
export async function POST(req: Request) {

  try {

    const session = await auth();

    console.log("SESSION FROM API:", session);

    if (!session?.user) {

      return NextResponse.json(
        {
          message: "Unauthorized"
        },
        {
          status: 401
        }
      );

    }

    const workspaceId = session.user.workspaceId;


    if (!workspaceId) {

      return NextResponse.json(
        {
          message: "Workspace not found"
        },
        {
          status: 400
        }
      );

    } 

    if (session.user.role === "VIEWER") {
  return NextResponse.json(
    {
      message: "Forbidden"
    },
    {
      status: 403
    }
  );
}

    const body = await req.json();


    const {
      content,
      channel,
      customerLabel,
      sourceRef
    } = body;



    if (!content || !channel) {

      return NextResponse.json(
        {
          message: "Required fields missing"
        },
        {
          status: 400
        }
      );

    } 

// AI ANALYSIS
  
    const aiResult = await analyzeFeedback(content);

    console.log("AI RESULT:", aiResult);
    const embedding = await generateEmbedding(content);

    const feedback = await prisma.feedback.create({

  data: {

    content,
    channel,
    workspaceId,
    customerLabel,
    sourceRef,

    sentiment: aiResult.sentiment,
    sentimentScore: aiResult.score,
    aiSummary: aiResult.summary,
    featureArea: aiResult.featureArea,
    aiRationale: aiResult.rationale,
    embedding,
  },

});

// SAVE AI THEMES

if (aiResult.themes && aiResult.themes.length > 0) {

  for (const item of aiResult.themes) {

    const theme = await prisma.theme.upsert({

      where: {
        workspaceId_name: {
          workspaceId,
          name: item.name
        }
      },

      update: {},

      create: {
        name: item.name,
        workspaceId
      }

    });


    await prisma.feedbackTheme.create({

      data: {

        feedbackId: feedback.id,
        themeId: theme.id,
        confidence: item.confidence

      }

    });

  }

}
// CREATE NOTIFICATIONS
try {
  const workspaceUsers = await prisma.user.findMany({
    where: {
      workspaceId,
    },
    select: {
      id: true,
    },
  });

  const notificationData: Prisma.NotificationCreateManyInput[] =
    workspaceUsers.flatMap((user) => {
      const notifications: Prisma.NotificationCreateManyInput[] = [
        {
          userId: user.id,
          workspaceId,
          feedbackId: feedback.id,
          type: "NEW_FEEDBACK",
          message: `New feedback received from ${customerLabel || "a customer"}.`,
        },
      ];

      if (feedback.sentiment === "NEG") {
        notifications.push({
          userId: user.id,
          workspaceId,
          feedbackId: feedback.id,
          type: "NEGATIVE_FEEDBACK",
          message: `Negative feedback received from ${customerLabel || "a customer"}.`,
        });
      }

      return notifications;
    });

  if (notificationData.length > 0) {
    await prisma.notification.createMany({
      data: notificationData,
      skipDuplicates: true,
    });
  }
} catch (notificationError) {
  console.error("NOTIFICATION CREATE ERROR:", notificationError);
}

    return NextResponse.json(

      {
        message: "Feedback created successfully",
        feedback
      },

      {
        status: 201
      }

    );


  } catch (error) {
  console.error("CREATE FEEDBACK ERROR:", error);

  return NextResponse.json(
    {
      message: "Server error",
      error: error instanceof Error ? error.message : String(error)
    },
    {
      status: 500
    }
  );
 }
}

// GET FEEDBACK OF CURRENT USER WORKSPACE

export async function GET(req: Request) {
  try {
    const requestStart = Date.now();

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const workspaceId = session.user.workspaceId;

    if (!workspaceId) {
      return NextResponse.json(
        { success: false, message: "Workspace not found" },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(req.url);

    const search = searchParams.get("search")?.trim() || "";
    const sentiment = searchParams.get("sentiment") || "ALL";
    const status = searchParams.get("status") || "ALL";
    const channel = searchParams.get("channel") || "ALL";
    const theme = searchParams.get("theme") || "ALL";
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const page = Math.max(
      1,
      Number.parseInt(searchParams.get("page") || "1", 10) || 1
    );

    const fetchAll = searchParams.get("all") === "true";
    const limit = fetchAll ? 1000 : 10;
    const skip = fetchAll ? 0 : (page - 1) * limit;

    const where: Prisma.FeedbackWhereInput = {
  workspaceId,
};

    if (search) {
      where.OR = [
        { content: { contains: search, mode: "insensitive" } },
        { customerLabel: { contains: search, mode: "insensitive" } },
      ];
    }

    if (["POS", "NEU", "NEG"].includes(sentiment)) {
      where.sentiment = sentiment as "POS" | "NEU" | "NEG";
    }

    if (["NEW", "REVIEWED", "ACTIONED"].includes(status)) {
      where.status = status as "NEW" | "REVIEWED" | "ACTIONED";
    }

    if (channel !== "ALL") {
      where.channel = channel;
    }

    if (theme !== "ALL") {
      where.themes = {
        some: {
          theme: {
            name: theme,
          },
        },
      };
    }

    if (from || to) {
      where.createdAt = {};

      if (from) {
        const fromDate = new Date(`${from}T00:00:00.000Z`);

        if (Number.isNaN(fromDate.getTime())) {
          return NextResponse.json(
            { success: false, message: "Invalid start date" },
            { status: 400 }
          );
        }

        where.createdAt.gte = fromDate;
      }

      if (to) {
        const toDate = new Date(`${to}T00:00:00.000Z`);

        if (Number.isNaN(toDate.getTime())) {
          return NextResponse.json(
            { success: false, message: "Invalid end date" },
            { status: 400 }
          );
        }

        toDate.setUTCDate(toDate.getUTCDate() + 1);
        where.createdAt.lt = toDate;
      }
    }
// LIGHTWEIGHT ANALYTICS DATA
if (fetchAll && searchParams.get("analytics") === "true") {
  const feedbacks = await prisma.feedback.findMany({
    where,
    select: {
      createdAt: true,
      sentiment: true,
      sentimentScore: true,
      channel: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return NextResponse.json({
    success: true,
    data: feedbacks,
    pagination: {
      page: 1,
      limit: feedbacks.length,
      total: feedbacks.length,
      totalPages: 1,
    },
  });
}

await prisma.feedback.findMany({
  where,
  select: {
    id: true,
  },
  orderBy: {
    createdAt: "desc",
  },
  skip,
  take: limit,
});

await prisma.feedback.findMany({
  where,
  select: {
    id: true,
    content: true,
    sentiment: true,
    sentimentScore: true,
    status: true,
    channel: true,
    createdAt: true,
    customerLabel: true,
  },
  orderBy: {
    createdAt: "desc",
  },
  skip,
  take: limit,
});

// FULL QUERY
const themeQueryStart = Date.now();

const feedbacks = await prisma.feedback.findMany({
  where,
  select: {
    id: true,
    content: true,
    sentiment: true,
    sentimentScore: true,
    status: true,
    channel: true,
    createdAt: true,
    customerLabel: true,
    themes: {
      select: {
        theme: {
          select: {
            name: true,
          },
        },
      },
    },
  },
  orderBy: { createdAt: "desc" },
  skip,
  take: limit,
});

console.log(
  "FEEDBACK SELECT WITH THEMES TIME:",
  Date.now() - themeQueryStart,
  "ms"
);

// COUNT QUERY
const countStart = Date.now();

const total = await prisma.feedback.count({ where });

console.log(
  "FEEDBACK COUNT TIME:",
  Date.now() - countStart,
  "ms"
);

    const data = feedbacks.map((feedback) => ({
      ...feedback,
      themes: feedback.themes.map((item) => ({
        name: item.theme.name,
      })),
    }));

  console.log(
  "FEEDBACK TOTAL TIME:",
  Date.now() - requestStart,
  "ms"
);

    return NextResponse.json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("FETCH FEEDBACK ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch feedback",
      },
      { status: 500 }
    );
  }
}
