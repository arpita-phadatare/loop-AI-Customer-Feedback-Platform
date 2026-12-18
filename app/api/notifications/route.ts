
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// GET NOTIFICATIONS
export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id || !session.user.workspaceId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const workspaceId = session.user.workspaceId;

    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId, workspaceId },
        include: {
          feedback: {
            select: {
              id: true,
              content: true,
              customerLabel: true,
              sentiment: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),

      prisma.notification.count({
        where: {
          userId,
          workspaceId,
          isRead: false,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      notifications,
      unreadCount,
    });
  } catch (error) {
    console.error("FETCH NOTIFICATIONS ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch notifications" },
      { status: 500 }
    );
  }
}

// MARK NOTIFICATION AS READ
export async function PATCH(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id || !session.user.workspaceId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const workspaceId = session.user.workspaceId;
    const body = await req.json();

    if (body.markAll === true) {
      await prisma.notification.updateMany({
        where: {
          userId,
          workspaceId,
          isRead: false,
        },
        data: {
          isRead: true,
        },
      });

      return NextResponse.json({
        success: true,
        message: "All notifications marked as read",
      });
    }

    if (typeof body.id !== "string" || !body.id.trim()) {
      return NextResponse.json(
        { success: false, message: "Notification ID required" },
        { status: 400 }
      );
    }

    const result = await prisma.notification.updateMany({
      where: {
        id: body.id,
        userId,
        workspaceId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Notification marked as read",
      updated: result.count,
    });
  } catch (error) {
    console.error("MARK NOTIFICATION READ ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update notification" },
      { status: 500 }
    );
  }
}
