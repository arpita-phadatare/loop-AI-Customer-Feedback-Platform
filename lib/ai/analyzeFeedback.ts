
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY!
);

const FeedbackAnalysisSchema = z.object({
  sentiment: z.enum(["POS", "NEG", "NEU"]),
  score: z.number().min(-1).max(1),
  summary: z.string().min(1).max(300),
  themes: z.array(
    z.object({
      name: z.string().min(1).max(80),
      confidence: z.number().min(0).max(1),
    })
  ).max(10),
  featureArea: z.string().min(1).max(100),
  rationale: z.string().min(1).max(300),
});

export type FeedbackAnalysis = z.infer<
  typeof FeedbackAnalysisSchema
>;

export async function analyzeFeedback(
  content: string
): Promise<FeedbackAnalysis> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const fallback: FeedbackAnalysis = {
    sentiment: "NEU",
    score: 0,
    summary: content.slice(0, 250),
    themes: [],
    featureArea: "Other",
    rationale: "AI analysis was unavailable; neutral fallback applied.",
  };

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash",
    });

    const prompt = `
You are a customer feedback analysis AI.

Analyze the customer feedback below.

Return ONLY valid JSON without markdown.

Required JSON format:
{
  "sentiment": "POS",
  "score": 0.9,
  "summary": "Short summary",
  "themes": [
    {
      "name": "Customer Support",
      "confidence": 0.9
    }
  ],
  "featureArea": "Customer Support",
  "rationale": "The customer praises the quick support response."
}

Rules:
- sentiment must be exactly POS, NEG, or NEU.
- score must be between -1 and 1.
- confidence must be between 0 and 1.
- summary must be concise.
- themes must be an array of relevant themes.
- featureArea must be one short label describing the product or service area.
- rationale must be one concise sentence explaining the classification.
- Do not invent information not present in the feedback.

Customer feedback:
${content}
`;

    const result = await model.generateContent(prompt);
    const response = result.response.text().trim();

    const cleanedResponse = response
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const parsed: unknown = JSON.parse(cleanedResponse);

    return FeedbackAnalysisSchema.parse(parsed);
  } catch (error) {
    console.error("Feedback AI analysis failed:", error);
    return fallback;
  }
}
