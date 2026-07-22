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


    // Total Feedback

    const totalFeedback = await prisma.feedback.count({
      where:{
        workspaceId
      }
    });


    // Sentiment Count

    const sentimentData = await prisma.feedback.groupBy({

      by:[
        "sentiment"
      ],

      where:{
        workspaceId
      },

      _count:{
        sentiment:true
      }

    });


    let positive = 0;
    let negative = 0;
    let neutral = 0;


    sentimentData.forEach((item)=>{

      if(item.sentiment === "POS"){
        positive = item._count.sentiment;
      }

      if(item.sentiment === "NEG"){
        negative = item._count.sentiment;
      }

      if(item.sentiment === "NEU"){
        neutral = item._count.sentiment;
      }

    });


    return NextResponse.json({

      totalFeedback,

      positive,

      negative,

      neutral

    });


  } catch(error){

    console.log(error);


    return NextResponse.json(
      {
        message:"Failed to fetch dashboard overview"
      },
      {
        status:500
      }
    );

  }

}