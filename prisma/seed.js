import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();


async function main() {

  const passwordHash = await bcrypt.hash(
    "password123",
    10
  );


  const workspace = await prisma.workspace.create({
    data:{
      name:"Demo Workspace"
    }
  });


  const user = await prisma.user.create({
    data:{
      name:"Demo User",
      email:"demo@loop.com",
      passwordHash,
      role:"ADMIN",
      workspaceId:workspace.id
    }
  });


  const feedback = await prisma.feedback.create({
    data:{
      content:
      "The dashboard is very useful but needs faster loading",

      channel:"WEB",

      customerLabel:"Demo Customer",

      sentiment:"NEU",

      sentimentScore:0.5,

      status:"NEW",

      workspaceId:workspace.id
    }
  });


  await prisma.report.create({
    data:{
      title:"Weekly Feedback Report",

      periodStart:new Date(),

      periodEnd:new Date(),

      contentJson:{
        summary:"Customer feedback analysis report"
      },

      workspaceId:workspace.id,

      createdBy:user.id
    }
  });


  console.log("Database seeded successfully");


}


main()
.then(async()=>{
  await prisma.$disconnect();
})
.catch(async(error)=>{

  console.log(error);

  await prisma.$disconnect();

  process.exit(1);

});