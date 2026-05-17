import type { OpenRouterModel } from "@/lib/pricing/sync/openrouter";
import type { LlmModel } from "@/types";

/** Maps app model ids → OpenRouter model slugs (first match wins) */
export const LLM_OPENROUTER_SLUGS: Record<string, string[]> = {
  "claude-opus-4": ["anthropic/claude-opus-4"],
  "claude-sonnet-4": ["anthropic/claude-sonnet-4.5", "anthropic/claude-sonnet-4.6"],
  "claude-haiku-35": ["anthropic/claude-haiku-4.5"],
  "gpt-4o": ["openai/gpt-4o"],
  "gpt-4o-mini": ["openai/gpt-4o-mini"],
  o3: ["openai/o3"],
  "gemini-25-pro": ["google/gemini-2.5-pro"],
  "gemini-25-flash": ["google/gemini-2.5-flash"],
  "deepseek-r1": ["deepseek/deepseek-r1"],
  "llama-33-70b": ["meta-llama/llama-3.3-70b-instruct"],
};

export function resolveOpenRouterSlug(
  seed: LlmModel,
  modelsBySlug: Map<string, OpenRouterModel>,
): string | undefined {
  const candidates = LLM_OPENROUTER_SLUGS[seed.id] ?? [];
  for (const slug of candidates) {
    if (modelsBySlug.has(slug)) return slug;
  }
  return undefined;
}
