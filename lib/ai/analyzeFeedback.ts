import { GoogleGenerativeAI } from "@google/generative-ai";


const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY!
);


export async function analyzeFeedback(content: string) {


  const model = genAI.getGenerativeModel({
  model: "gemini-3.6-flash"
  });


  const prompt = `
You are a customer feedback analysis AI.

Analyze this feedback and return only JSON.

Format:

{
 "sentiment":"POS|NEU|NEG",
 "score":0.0,
 "summary":"short summary",
 "themes":[
   {
    "name":"theme name",
    "confidence":0.0
   }
 ]
}

Feedback:
${content}
`;


  const result = await model.generateContent(prompt);


  const response =
    result.response.text();


  return JSON.parse(response);

}