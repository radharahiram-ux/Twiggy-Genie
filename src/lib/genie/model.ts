import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createGroq } from "@ai-sdk/groq";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import type { LanguageModel } from "ai";

export type AiProviderName = "gemini" | "groq" | "openrouter";

export function getAiProviderName(): AiProviderName {
  const raw = (process.env.AI_PROVIDER ?? "gemini").toLowerCase().trim();
  if (raw === "groq" || raw === "openrouter" || raw === "gemini") {
    return raw;
  }
  return "gemini";
}

export function getGenieModel(): {
  model: LanguageModel;
  provider: AiProviderName;
  modelId: string;
} {
  const provider = getAiProviderName();

  if (provider === "groq") {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("GROQ_API_KEY is required when AI_PROVIDER=groq");
    }
    const modelId = process.env.AI_MODEL || "llama-3.3-70b-versatile";
    const groq = createGroq({ apiKey });
    return { model: groq(modelId), provider, modelId };
  }

  if (provider === "openrouter") {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error(
        "OPENROUTER_API_KEY is required when AI_PROVIDER=openrouter"
      );
    }
    const modelId = process.env.AI_MODEL || "google/gemini-2.5-flash";
    const openrouter = createOpenAICompatible({
      name: "openrouter",
      baseURL: "https://openrouter.ai/api/v1",
      apiKey,
    });
    return { model: openrouter(modelId), provider, modelId };
  }

  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GOOGLE_GENERATIVE_AI_API_KEY is required when AI_PROVIDER=gemini"
    );
  }
  const modelId = process.env.AI_MODEL || "gemini-2.5-flash";
  const google = createGoogleGenerativeAI({ apiKey });
  return { model: google(modelId), provider, modelId };
}
