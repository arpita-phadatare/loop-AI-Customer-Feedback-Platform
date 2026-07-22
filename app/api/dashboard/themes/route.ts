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


    const themes = await prisma.feedbackTheme.groupBy({

      by: [
        "themeId"
      ],

      where: {

        feedback: {
          workspaceId
        }

      },

      _count: {

        themeId: true

      }

    });


    const themeData = await Promise.all(

      themes.map(async (item) => {

        const theme = await prisma.theme.findUnique({

          where: {
            id: item.themeId
          }

        });


        return {

          theme: theme?.name,

          count: item._count.themeId

        };

      })

    );


    return NextResponse.json(themeData);


  } catch(error) {

    console.log(error);


    return NextResponse.json(
      {
        message:"Failed to fetch themes"
      },
      {
        status:500
      }
    );

  }

}