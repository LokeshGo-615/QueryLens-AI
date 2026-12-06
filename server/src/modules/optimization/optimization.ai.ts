
import { env } from "../../config/env.js";

import {
  getGeminiClient,
} from "../../config/gemini.js";

import {
  ApiError,
} from "../../utils/ApiError.js";

import {
  aiOptimizationOutputSchema,
} from "./optimization.schema.js";

import {
  OPTIMIZATION_SYSTEM_PROMPT,
  buildOptimizationPrompt,
} from "./optimization.prompt.js";

import type {
  OptimizationContext,
  AIOptimizationOutput,
} from "./optimization.types.js";

const MAX_CONTEXT_LENGTH = 100000;

export const generateAIOptimization = async (
  context: OptimizationContext
): Promise<AIOptimizationOutput> => {

  const client = getGeminiClient();

  const prompt = buildOptimizationPrompt(context);

  // 1. Validate context size

  if (prompt.length > MAX_CONTEXT_LENGTH) {
    throw new ApiError(
      413,
      "Query optimization context is too large"
    );
  }

  let responseText: string | undefined;

  // 2. Generate AI response

  try {

    console.log(
      `Requesting Gemini model: ${env.GEMINI_MODEL}`
    );

    const response =
      await client.models.generateContent({

        model: env.GEMINI_MODEL,

        contents: prompt,

        config: {

          systemInstruction:
            OPTIMIZATION_SYSTEM_PROMPT,

          temperature: 0.2,

          maxOutputTokens: 8192,

          responseMimeType: "application/json",

        },

      });

    responseText = response.text;

  } catch (error: unknown) {

    const aiError = error as {
      status?: number;
      name?: string;
      code?: string;
      message?: string;
    };

    console.error("Gemini request failed:", {
      model: env.GEMINI_MODEL,
      status: aiError.status,
      name: aiError.name,
      code: aiError.code,
    });

    // Model unavailable

    if (aiError.status === 404) {

      throw new ApiError(
        503,
        `Configured AI model "${env.GEMINI_MODEL}" is unavailable or does not support generateContent. Check GEMINI_MODEL in your .env file.`
      );
    }

    // Rate limit or quota exceeded

    if (aiError.status === 429) {

      throw new ApiError(
        429,
        "AI service rate limit or quota exceeded. Try again later."
      );
    }

    // Authentication or permission failure

    if (
      aiError.status === 401 ||
      aiError.status === 403
    ) {

      throw new ApiError(
        503,
        "AI service authentication failed. Check API key and permissions."
      );
    }

    // Invalid provider request

    if (aiError.status === 400) {

      throw new ApiError(
        502,
        "Gemini rejected the optimization request. Check model compatibility and configuration."
      );
    }

    // Timeout handling

    if (
      aiError.status === 408 ||
      aiError.status === 504 ||
      aiError.name === "AbortError" ||
      aiError.name === "TimeoutError" ||
      aiError.code === "ETIMEDOUT"
    ) {

      throw new ApiError(
        504,
        "AI optimization request timed out"
      );
    }

    // Provider unavailable

    if (
      aiError.status === 500 ||
      aiError.status === 502 ||
      aiError.status === 503
    ) {

      throw new ApiError(
        503,
        "Gemini service is temporarily unavailable. Try again later."
      );
    }

    // Unexpected provider error

    throw new ApiError(
      502,
      "AI optimization service encountered an unexpected error"
    );
  }

  // 3. Validate response availability

  if (!responseText?.trim()) {

    throw new ApiError(
      502,
      "AI service returned an empty response"
    );
  }

  // 4. Parse JSON response

  let parsed: unknown;

  try {

    parsed = JSON.parse(responseText);

  } catch {

    console.error(
      "Gemini returned malformed JSON"
    );

    throw new ApiError(
      502,
      "AI service returned invalid JSON"
    );
  }

  // 5. Validate response structure

  const validation =
    aiOptimizationOutputSchema.safeParse(parsed);

  if (!validation.success) {

    console.error(
      "AI response validation failed:",
      validation.error.issues.map(
        issue => ({
          path: issue.path,
          code: issue.code,
          message: issue.message,
        })
      )
    );

    throw new ApiError(
      502,
      "AI response did not match the expected format"
    );
  }

  // 6. Return validated AI response

  console.log(
    "AI optimization generated and validated successfully"
  );

  return validation.data;
};
