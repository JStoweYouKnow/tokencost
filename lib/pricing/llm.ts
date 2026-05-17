import type { LlmModel } from "@/types";

export const LLM_MODELS: LlmModel[] = [
  {
    id: "claude-opus-4",
    provider: "Anthropic",
    name: "Claude Opus 4",
    contextK: 200,
    in: 15,
    out: 75,
  },
  {
    id: "claude-sonnet-4",
    provider: "Anthropic",
    name: "Claude Sonnet 4.5",
    contextK: 200,
    in: 3,
    out: 15,
  },
  {
    id: "claude-haiku-35",
    provider: "Anthropic",
    name: "Claude Haiku 3.5",
    contextK: 200,
    in: 0.8,
    out: 4,
  },
  {
    id: "gpt-4o",
    provider: "OpenAI",
    name: "GPT-4o",
    contextK: 128,
    in: 2.5,
    out: 10,
  },
  {
    id: "gpt-4o-mini",
    provider: "OpenAI",
    name: "GPT-4o Mini",
    contextK: 128,
    in: 0.15,
    out: 0.6,
  },
  {
    id: "o3",
    provider: "OpenAI",
    name: "o3",
    contextK: 200,
    in: 10,
    out: 40,
  },
  {
    id: "gemini-25-pro",
    provider: "Google",
    name: "Gemini 2.5 Pro",
    contextK: 1000,
    in: 1.25,
    out: 10,
  },
  {
    id: "gemini-25-flash",
    provider: "Google",
    name: "Gemini 2.5 Flash",
    contextK: 1000,
    in: 0.15,
    out: 0.6,
  },
  {
    id: "deepseek-r1",
    provider: "DeepSeek",
    name: "DeepSeek R1",
    contextK: 128,
    in: 0.55,
    out: 2.19,
  },
  {
    id: "llama-33-70b",
    provider: "Meta / Groq",
    name: "Llama 3.3 70B",
    contextK: 128,
    in: 0.59,
    out: 0.79,
  },
];

export const DEFAULT_LLM_ID = "claude-sonnet-4";

export function getLlmModel(id: string): LlmModel | undefined {
  return LLM_MODELS.find((m) => m.id === id);
}

export function getDefaultLlmModel(): LlmModel {
  return getLlmModel(DEFAULT_LLM_ID) ?? LLM_MODELS[0];
}
