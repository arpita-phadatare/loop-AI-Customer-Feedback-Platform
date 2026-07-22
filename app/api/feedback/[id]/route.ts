import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const feedback = await prisma.feedback.findUnique({
      where: {
        id: params.id,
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

    return NextResponse.json(feedback, { status: 200 });

  } catch (error) {
    console.error(error);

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

    const { id } = await params;

    const body = await req.json();

    const updatedFeedback = await prisma.feedback.update({
      where: {
        id
      },
      data: {
        content: body.content,
        status: body.status,
        sentiment: body.sentiment,
        sentimentScore: body.sentimentScore,
        aiSummary: body.aiSummary
      }
    });


    return NextResponse.json(
      {
        message: "Feedback updated successfully",
        feedback: updatedFeedback
      },
      {
        status:200
      }
    );


  } catch(error) {

    console.error("UPDATE ERROR:", error);

    return NextResponse.json(
      {
        message:"Failed to update feedback"
      },
      {
        status:500
      }
    );

  }
}

// DELETE FEEDBACK
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {

    await prisma.feedback.delete({
      where:{
        id: params.id
      }
    });


    return NextResponse.json(
      {
        message:"Feedback deleted successfully"
      },
      {
        status:200
      }
    );


  } catch(error) {

    console.error(error);

    return NextResponse.json(
      {
        message:"Failed to delete feedback"
      },
      {
        status:500
      }
    );

  }
}