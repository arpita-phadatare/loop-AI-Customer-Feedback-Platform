import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";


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



    const feedback = await prisma.feedback.create({

      data: {

        content,
        channel,
        workspaceId,
        customerLabel,
        sourceRef,
        sentimentScore: 0

      }

    });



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