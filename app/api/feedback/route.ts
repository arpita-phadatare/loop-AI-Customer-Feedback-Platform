import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { analyzeFeedback } from "@/lib/ai/analyzeFeedback";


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

    const feedback = await prisma.feedback.create({

  data: {

    content,
    channel,
    workspaceId,
    customerLabel,
    sourceRef,

    sentiment: aiResult.sentiment,
    sentimentScore: aiResult.score,
    aiSummary: aiResult.summary

  }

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

    return NextResponse.json(

      {
        message: "Feedback created successfully",
        feedback
      },

      {
        status: 201
      }

    );


  } catch(error) {


    console.log(error);


    return NextResponse.json(

      {
        message: "Server error"
      },

      {
        status:500
      }

    );

  }

}





// GET FEEDBACK OF CURRENT USER WORKSPACE

export async function GET() {

  try {


    const session = await auth();



    if (!session?.user) {

      return NextResponse.json(
        {
          message: "Unauthorized"
        },
        {
          status:401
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
          status:400
        }
      );

    }



    const feedbacks = await prisma.feedback.findMany({

      where: {

        workspaceId: workspaceId

      },


      orderBy: {

        createdAt: "desc"

      }

    });



    return NextResponse.json({

      success:true,
      data:feedbacks

    });



  } catch(error) {


    console.log(error);



    return NextResponse.json(

      {
        success:false,
        message:"Failed to fetch feedback"
      },

      {
        status:500
      }

    );

  }

}