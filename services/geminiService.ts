import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const getGeminiResponse = async (
  context: string,
  query: string,
  modelName: string = 'gemini-3-flash-preview'
): Promise<string> => {
  if (!apiKey) {
    return "Error: API Key is missing. Please configure your environment.";
  }

  try {
    const prompt = `
    Context from PDF Document:
    ${context}

    User Question:
    ${query}

    Instructions:
    Answer the user's question based strictly on the provided context. If the answer is not in the context, say so politely.
    Keep formatting clean (Markdown supported).
    `;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
    });

    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I encountered an error while processing your request. Please try again later.";
  }
};

export const summarizeText = async (
  text: string
): Promise<string> => {
    if (!apiKey) return "API Key missing.";

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Please provide a concise but comprehensive summary of the following document text. Structure it with bullet points for key takeaways:\n\n${text}`
        });
        return response.text || "Could not summarize.";
    } catch (e) {
        console.error(e);
        return "Error summarizing document.";
    }
}
