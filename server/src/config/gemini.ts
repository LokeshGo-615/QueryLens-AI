
import { GoogleGenAI } from "@google/genai";

import { env } from "./env.js";

import { ApiError } from "../utils/ApiError.js";

let geminiClient: GoogleGenAI | null = null;

export const isAIConfigured = (): boolean => {
  return Boolean(env.GEMINI_API_KEY);
};

export const getGeminiClient = (): GoogleGenAI => {

  if (!env.GEMINI_API_KEY) {
    throw new ApiError(
      503,
      "AI optimization service is not configured"
    );
  }

  if (!geminiClient) {

    geminiClient = new GoogleGenAI({

      apiKey: env.GEMINI_API_KEY,

      httpOptions: {
        timeout: env.AI_TIMEOUT_MS,
      },

    });
  }

  return geminiClient;
};
