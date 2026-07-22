import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";


export async function GET() {

  try {

    const session = await auth();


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


    const feedbacks = await prisma.feedback.findMany({

      where: {
        workspaceId
      },

      select: {
        sentiment: true,
        createdAt: true
      },

      orderBy: {
        createdAt: "asc"
      }

    });


    const trends: any = {};


    feedbacks.forEach((feedback) => {

      const date = feedback.createdAt
        .toISOString()
        .split("T")[0];


      if (!trends[date]) {

        trends[date] = {
          date,
          positive: 0,
          negative: 0,
          neutral: 0
        };

      }


      if (feedback.sentiment === "POS") {

        trends[date].positive++;

      }


      if (feedback.sentiment === "NEG") {

        trends[date].negative++;

      }


      if (feedback.sentiment === "NEU") {

        trends[date].neutral++;

      }

    });


    return NextResponse.json(
      Object.values(trends)
    );


  } catch(error) {

    console.log(error);


    return NextResponse.json(
      {
        message:"Failed to fetch sentiment trends"
      },
      {
        status:500
      }
    );

  }

}