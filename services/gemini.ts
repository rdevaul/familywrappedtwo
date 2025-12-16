import { GoogleGenAI } from "@google/genai";
import { ThemeId, THEMES } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Converts a base64 string to the format expected by the Gemini SDK inlineData
 */
const formatInlineData = (base64String: string, mimeType: string) => {
  // Remove the data URL prefix if present (e.g., "data:image/jpeg;base64,")
  const data = base64String.split(',')[1] || base64String;
  return {
    inlineData: {
      mimeType,
      data,
    },
  };
};

/**
 * Generates an artistic rendition of a photo using Gemini 2.5 Flash Image.
 */
export const generateStyledImage = async (base64Image: string, themeId: ThemeId): Promise<string> => {
  const theme = THEMES[themeId];
  if (!theme) throw new Error("Invalid theme selected");

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          formatInlineData(base64Image, 'image/jpeg'),
          {
            text: theme.prompt,
          },
        ],
      },
    });

    // Iterate through parts to find the image
    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Error generating styled image:", error);
    throw error;
  }
};

/**
 * Infers a warm, nostalgic caption for a photo using Gemini 2.5 Flash.
 */
export const generateCaption = async (base64Image: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          formatInlineData(base64Image, 'image/jpeg'),
          {
            text: 'Look at this family photo. Write a short, warm, 1-sentence caption for a holiday card "Year in Review". It should feel nostalgic and celebratory. Do not be overly descriptive of visual details (like "a man standing"), but focus on the feeling or moment.',
          },
        ],
      },
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error generating caption:", error);
    return "A beautiful memory from 2025.";
  }
};