import { GoogleGenAI } from "@google/genai";

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  console.log("Gemini API key loaded:", Boolean(apiKey));
  console.log("Gemini API key length:", apiKey?.length);

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from environment variables");
  }

  return new GoogleGenAI({
    apiKey,
  });
}

export async function GenerateAIResponse(prompt) {
  const ai = getGeminiClient();

  const response = await ai.interactions.create({
    model: "gemini-3.8-flash",
    input: prompt,
    store: false,
  });

  return response.output_text;
}
