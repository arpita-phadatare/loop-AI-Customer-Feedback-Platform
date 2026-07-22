import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";


export async function POST(req: Request) {

  try {

    const body = await req.json();


    const {
      name,
      email,
      password,
      workspaceName
    } = body;


    if (!email || !password || !workspaceName) {

      return NextResponse.json(
        {
          message: "Required fields are missing"
        },
        {
          status: 400
        }
      );

    }


    // Check existing user

    const existingUser = await prisma.user.findUnique({

      where: {
        email
      }

    });


    if (existingUser) {

      return NextResponse.json(
        {
          message: "User already exists"
        },
        {
          status: 409
        }
      );

    }



    // Hash password

    const passwordHash = await bcrypt.hash(password, 10);



    // Create workspace and user

    const workspace = await prisma.workspace.create({

      data: {

        name: workspaceName,

        users: {

          create: {

            name,
            email,
            passwordHash,
            role: "ADMIN"

          }

        }

      },


      include: {

        users: true

      }

    });



    const user = workspace.users[0];



    return NextResponse.json(

      {

        message: "Registration successful",

        user: {

          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          workspaceId: user.workspaceId

        },


        workspace: {

          id: workspace.id,
          name: workspace.name

        }

      },

      {

        status: 201

      }

    );


  } catch (error) {


    console.log(error);


    return NextResponse.json(

      {
        message: "Something went wrong"
      },

      {
        status: 500
      }

    );


  }

}