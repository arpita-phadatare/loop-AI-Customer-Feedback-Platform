import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const workspaceId = session.user.workspaceId;

    if (!workspaceId) {
      return NextResponse.json(
        {
          message: "Workspace not found",
        },
        {
          status: 400,
        }
      );
    }


const feedbacks = await prisma.feedback.findMany({
  where: {
    workspaceId,
  },
  select: {
    id: true,
    content: true,
    sentiment: true,
    sentimentScore: true,
    createdAt: true,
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
  orderBy: {
    createdAt: "desc",
  },
});


    const result = feedbacks.map((feedback) => ({
      id: feedback.id,
      content: feedback.content,
      sentiment: feedback.sentiment,
      sentimentScore: feedback.sentimentScore,
      createdAt: feedback.createdAt,

      themes: feedback.themes.map((item) => ({
        name: item.theme.name,
      })),
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("AI INSIGHTS ERROR:", error);

    return NextResponse.json(
      {
        message: "Failed to fetch AI insights",
      },
      {
        status: 500,
      }
    );
  }
}
