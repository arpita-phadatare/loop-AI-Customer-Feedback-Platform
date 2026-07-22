import { NextResponse } from "next/server";
import { analyzeFeedback } from "@/lib/ai/analyzeFeedback";


export async function GET() {

  try {

    const result = await analyzeFeedback(
      "Customer is unhappy because the application is very slow and crashes frequently"
    );


    return NextResponse.json({
      success: true,
      result
    });


  }  catch (error) {

  console.log("AI ERROR:", error);

  return NextResponse.json(
    {
      success:false,
      message:"AI analysis failed",
      error:String(error)
    },
    {
      status:500
    }
  );

}

}