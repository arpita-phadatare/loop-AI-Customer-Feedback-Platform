require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const prisma = new PrismaClient();

async function main() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: "gemini-embedding-001"
  });

  const feedbacks = await prisma.feedback.findMany({
    where: { embedding: null },
    select: { id: true, content: true },
    take: 15,
    orderBy: { createdAt: "asc" }
  });

  console.log("Selected feedbacks:", feedbacks.length);

  let success = 0;

  for (const feedback of feedbacks) {
    try {
      const result = await model.embedContent({
        content: {
          role: "user",
          parts: [{ text: feedback.content }]
        }
      });

      const embedding = JSON.stringify(result.embedding.values);

      const updated = await prisma.feedback.updateMany({
        where: {
          id: feedback.id,
          embedding: null
        },
        data: { embedding }
      });

      if (updated.count === 1) {
        success++;
        console.log("Embedding saved:", feedback.id);
      } else {
        console.log("Skipped (already updated):", feedback.id);
      }
    } catch (error) {
      console.error("Failed:", feedback.id, error.message);
    }
  }

  console.log("Successful embeddings:", success);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
