import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { GameState, StoryResponse, ImageSize } from "../types";

// Helper to get client with the correct key source
const getClient = () => {
  // If we have a selected key in the environment (injected by the specialized UI), use it.
  // Otherwise fall back to process.env.API_KEY if available (development).
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateStorySegment = async (
  history: string,
  gameState: GameState,
  userChoice: string
): Promise<StoryResponse> => {
  const ai = getClient();
  const model = "gemini-3-flash-preview"; // Fast, smart enough for JSON schema

  const prompt = `
    You are an AI Dungeon Master for an infinite choose-your-own-adventure game.
    
    Current Game State:
    - Location: ${gameState.location}
    - Inventory: ${JSON.stringify(gameState.inventory)}
    - Current Quest: ${gameState.currentQuest}
    - Character Visual Traits: ${gameState.characterDescription || "A brave adventurer in worn leather armor."}

    Story History Summary:
    ${history.slice(-2000)}

    User Action: ${userChoice}

    Task:
    1. Advance the plot logically based on the user's choice.
    2. Offer 3 distinct, interesting choices for what to do next.
    3. Update the inventory (add/remove items) and quest if the story dictates.
    4. Provide a descriptive prompt for an image generator. It MUST include the "Character Visual Traits" to ensure the protagonist looks consistent. The style should be "Digital fantasy art, detailed, atmospheric".

    Output strictly in JSON.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          storyText: { type: Type.STRING },
          choices: { type: Type.ARRAY, items: { type: Type.STRING } },
          inventoryAdd: { type: Type.ARRAY, items: { type: Type.STRING } },
          inventoryRemove: { type: Type.ARRAY, items: { type: Type.STRING } },
          questUpdate: { type: Type.STRING },
          locationUpdate: { type: Type.STRING },
          imageDescription: { type: Type.STRING },
          characterVisualContext: { type: Type.STRING, description: "Updated visual description of the hero if it changes, or keep consistent." }
        },
        required: ["storyText", "choices", "imageDescription"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  return JSON.parse(text) as StoryResponse;
};

// Helper to extract base64 image from response
const extractImageFromResponse = (response: GenerateContentResponse): string => {
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
};

export const generateGameImage = async (
  prompt: string,
  size: ImageSize
): Promise<string> => {
  const ai = getClient();
  
  try {
    // Try High Quality Model first (requires paid/allowlisted key)
    const model = "gemini-3-pro-image-preview";
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
          imageSize: size
        }
      }
    });
    return extractImageFromResponse(response);

  } catch (error: any) {
    // If permission denied or other error, fallback to standard model
    console.warn("High-quality image generation failed, falling back to flash model.", error.message);
    
    try {
      const fallbackModel = "gemini-2.5-flash-image";
      const response = await ai.models.generateContent({
        model: fallbackModel,
        contents: {
          parts: [{ text: prompt }]
        },
        config: {
          imageConfig: {
            aspectRatio: "16:9",
            // gemini-2.5-flash-image does not support imageSize
          }
        }
      });
      return extractImageFromResponse(response);
    } catch (fallbackError) {
      console.error("Fallback image generation also failed", fallbackError);
      throw fallbackError;
    }
  }
};

export const chatWithBot = async (
  message: string,
  context: string
): Promise<string> => {
  const ai = getClient();
  const model = "gemini-3-pro-preview"; // Requested model for chatbot

  const systemInstruction = `
    You are a helpful assistant in the "Chronicles of Infinity" game universe.
    You know the current story context: ${context.slice(-1000)}.
    Answer the user's questions about the lore, mechanics, or what might happen, but do not spoil future events explicitly.
    Keep answers concise and immersive.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: message,
    config: {
      systemInstruction
    }
  });

  return response.text || "I cannot hear you over the winds of fate...";
};
