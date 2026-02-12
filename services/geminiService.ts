
import { GoogleGenAI } from "@google/genai";

export async function getGameStrategy(gameHistory: any[]) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Analyze this betting game history and provide a strategy (purely for simulation/entertainment). 
  History: ${JSON.stringify(gameHistory.slice(0, 10))}.
  Suggest the next possible outcome (Big/Small or Color) and explain the "reasoning" based on patterns like sequences or imbalances. 
  Keep it professional, encouraging, and concise.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are an expert game analyst for a digital color prediction platform. You help players understand patterns and statistical anomalies.",
        temperature: 0.7,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "The AI analyst is currently offline. Follow your intuition!";
  }
}
