
import { GoogleGenAI } from "@google/genai";

// Initialize the Google GenAI SDK with the API key from process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getHallwayEncouragement = async (type: string, studentName: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a very short, supportive, and funny hallway pass message for a high school student named ${studentName} who is going for a ${type} break. Make it sound like a cool teacher. Max 20 words.`,
      config: {
        temperature: 0.8,
        maxOutputTokens: 100,
      }
    });

    return response.text || "Have a quick break and hurry back!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The hallway is quiet. Make it a quick trip!";
  }
};

export const getTeacherSummary = async (passes: any[]): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze these hallway pass requests from today: ${JSON.stringify(passes)}. Provide a one-sentence summary of hallway activity levels or patterns to help the teacher manage the classroom better.`,
      config: {
        temperature: 0.5,
      }
    });
    return response.text || "Hallway traffic is normal today.";
  } catch (error) {
    return "Status: Classroom flow is steady.";
  }
};
