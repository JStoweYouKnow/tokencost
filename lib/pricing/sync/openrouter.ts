export type OpenRouterModel = {
  id: string;
  name: string;
  context_length: number;
  pricing: {
    prompt: string;
    completion: string;
  };
};

type OpenRouterResponse = {
  data: OpenRouterModel[];
};

const OPENROUTER_MODELS_URL = "https://openrouter.ai/api/v1/models";

export async function fetchOpenRouterModels(): Promise<OpenRouterModel[]> {
  const headers: HeadersInit = { Accept: "application/json" };

  if (process.env.OPENROUTER_API_KEY) {
    headers.Authorization = `Bearer ${process.env.OPENROUTER_API_KEY}`;
  }

  const response = await fetch(OPENROUTER_MODELS_URL, {
    headers,
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    throw new Error(
      `OpenRouter models API returned ${response.status} ${response.statusText}`,
    );
  }

  const body = (await response.json()) as OpenRouterResponse;
  return body.data ?? [];
}

/** OpenRouter quotes USD per token; we store USD per 1M tokens */
export function perMillionFromPerToken(rate: string): number {
  const perToken = Number.parseFloat(rate);
  if (!Number.isFinite(perToken)) return 0;
  return perToken * 1_000_000;
}

export function contextKFromLength(contextLength: number): number {
  if (!contextLength || contextLength <= 0) return 128;
  return Math.max(1, Math.round(contextLength / 1000));
}
