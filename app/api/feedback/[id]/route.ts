import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


// GET SINGLE FEEDBACK
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {

  try {

    const { id } = await params;

    const feedback = await prisma.feedback.findUnique({
      where: {
        id
      },
      include: {
        themes: {
          include:{
            theme:true
          }
        }
      }
    });


    if(!feedback){

      return NextResponse.json(
        {
          message:"Feedback not found"
        },
        {
          status:404
        }
      );

    }


    return NextResponse.json(
      feedback,
      {
        status:200
      }
    );


  } catch(error){

    console.error(error);

    return NextResponse.json(
      {
        message:"Internal Server Error"
      },
      {
        status:500
      }
    );

  }

}



// UPDATE FEEDBACK
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id:string }> }
){

  try{

    const {id}=await params;

    const body=await req.json();


    const updatedFeedback=await prisma.feedback.update({

      where:{
        id
      },

      data:{

        ...(body.content && {
          content:body.content
        }),

        ...(body.status && {
          status:body.status
        }),

        ...(body.sentiment && {
          sentiment:body.sentiment
        }),

        ...(body.sentimentScore && {
          sentimentScore:body.sentimentScore
        }),

        ...(body.aiSummary && {
          aiSummary:body.aiSummary
        })

      }

    });


    return NextResponse.json(
      {
        message:"Feedback updated successfully",
        feedback:updatedFeedback
      },
      {
        status:200
      }
    );


  }catch(error){

 console.error("UPDATE ERROR:",error);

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
  req:Request,
  {params}:{params:Promise<{id:string}>}
){

  try{

    const {id}=await params;


    await prisma.feedback.delete({

      where:{
        id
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


  }catch(error){

    console.error("DELETE ERROR:",error);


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