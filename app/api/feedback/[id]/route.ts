import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// GET SINGLE FEEDBACK
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    const feedback = await prisma.feedback.findFirst({
      where: {
        id,
        workspaceId,
      },
      include: {
        themes: {
          include: {
            theme: true,
          },
        },
      },
    });

    if (!feedback) {
      return NextResponse.json(
        { message: "Feedback not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(feedback, {
      status: 200,
    });
  } catch (error) {
    console.error("GET FEEDBACK ERROR:", error);

    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}


 // UPDATE FEEDBACK
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

    if (session.user.role === "VIEWER") {
      return NextResponse.json(
        { message: "Forbidden" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await req.json();

    const data: {
      content?: string;
      status?: "NEW" | "REVIEWED" | "ACTIONED";
    } = {};

    if (body.content !== undefined) {
      if (
        typeof body.content !== "string" ||
        !body.content.trim()
      ) {
        return NextResponse.json(
          { message: "Feedback content cannot be empty" },
          { status: 400 }
        );
      }

      data.content = body.content.trim();
    }

    if (body.status !== undefined) {
      const allowedStatuses = ["NEW", "REVIEWED", "ACTIONED"];

      if (
        typeof body.status !== "string" ||
        !allowedStatuses.includes(body.status)
      ) {
        return NextResponse.json(
          { message: "Invalid feedback status" },
          { status: 400 }
        );
      }

      data.status = body.status;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { message: "No valid fields provided for update" },
        { status: 400 }
      );
    }

    const existingFeedback = await prisma.feedback.findFirst({
      where: {
        id,
        workspaceId,
      },
      select: {
        id: true,
      },
    });

    if (!existingFeedback) {
      return NextResponse.json(
        { message: "Feedback not found" },
        { status: 404 }
      );
    }

    const updatedFeedback = await prisma.feedback.updateMany({
      where: {
        id,
        workspaceId,
      },
      data,
    });

    if (updatedFeedback.count === 0) {
      return NextResponse.json(
        { message: "Feedback not found" },
        { status: 404 }
      );
    }

    const feedback = await prisma.feedback.findFirst({
      where: {
        id,
        workspaceId,
      },
    });

    return NextResponse.json(
      {
        message: "Feedback updated successfully",
        feedback,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("UPDATE ERROR:", error);

    return NextResponse.json(
      { message: "Failed to update feedback" },
      { status: 500 }
    );
  }
}


// DELETE FEEDBACK — ADMIN AND ANALYST
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

    if (session.user.role === "VIEWER") {
      return NextResponse.json(
        { message: "Forbidden" },
        { status: 403 }
      );
    }

    const { id } = await params;

    const feedback = await prisma.feedback.findFirst({
      where: {
        id,
        workspaceId,
      },
    });

    if (!feedback) {
      return NextResponse.json(
        { message: "Feedback not found" },
        { status: 404 }
      );
    }

    await prisma.feedback.delete({
      where: {
        id,
      },
    });

    return NextResponse.json(
      {
        message: "Feedback deleted successfully",
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error("DELETE ERROR:", error);

    return NextResponse.json(
      { message: "Failed to delete feedback" },
      { status: 500 }
    );
  }
}