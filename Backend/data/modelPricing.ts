export interface ModelPricing {
  provider: string;
  model: string;
  tier: "flagship" | "mid" | "small";
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  cachedInputPricePerMillion?: number;
  batchDiscount?: number;
  sourceUrl: string;
  lastVerified: string;
}

export const modelPricing: ModelPricing[] = [
  // OPENAI
  {
    provider: "OpenAI",
    model: "gpt-6.3-astra",
    tier: "flagship",
    inputPricePerMillion: 8,
    outputPricePerMillion: 40,
    cachedInputPricePerMillion: 0.4,
    batchDiscount: 0.5,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    lastVerified: "2026-12-18",
  },
  {
    provider: "OpenAI",
    model: "gpt-6.2-sol",
    tier: "mid",
    inputPricePerMillion: 2,
    outputPricePerMillion: 10,
    cachedInputPricePerMillion: 0.1,
    batchDiscount: 0.5,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    lastVerified: "2026-12-18",
  },
  {
    provider: "OpenAI",
    model: "gpt-6.1-terra",
    tier: "mid",
    inputPricePerMillion: 1,
    outputPricePerMillion: 5,
    cachedInputPricePerMillion: 0.05,
    batchDiscount: 0.5,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    lastVerified: "2026-12-18",
  },
  {
    provider: "OpenAI",
    model: "gpt-6-luna",
    tier: "small",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.5,
    cachedInputPricePerMillion: 0.01,
    batchDiscount: 0.5,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    lastVerified: "2026-12-18",
  },

  // ANTHROPIC
  {
    provider: "Anthropic",
    model: "claude-fable-5-2",
    tier: "flagship",
    inputPricePerMillion: 8,
    outputPricePerMillion: 40,
    cachedInputPricePerMillion: 0.2,
    batchDiscount: 0.5,
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: "2026-12-18",
  },
  {
    provider: "Anthropic",
    model: "claude-sonnet-5-5",
    tier: "mid",
    inputPricePerMillion: 2,
    outputPricePerMillion: 10,
    cachedInputPricePerMillion: 0.1,
    batchDiscount: 0.5,
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: "2026-12-18",
  },
  {
    provider: "Anthropic",
    model: "claude-haiku-5-5",
    tier: "small",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.5,
    cachedInputPricePerMillion: 0.01,
    batchDiscount: 0.5,
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    lastVerified: "2026-12-18",
  },

  // GOOGLE
  {
    provider: "Google",
    model: "gemini-4-carbon",
    tier: "flagship",
    inputPricePerMillion: 4,
    outputPricePerMillion: 20,
    cachedInputPricePerMillion: 0.2,
    batchDiscount: 0.5,
    sourceUrl: "https://cloud.google.com/model-garden/pricing",
    lastVerified: "2026-12-18",
  },
  {
    provider: "Google",
    model: "gemini-4-neon",
    tier: "mid",
    inputPricePerMillion: 3,
    outputPricePerMillion: 15,
    cachedInputPricePerMillion: 0.15,
    batchDiscount: 0.5,
    sourceUrl: "https://cloud.google.com/model-garden/pricing",
    lastVerified: "2026-12-18",
  },
  {
    provider: "Google",
    model: "gemini-4-hydrogen",
    tier: "small",
    inputPricePerMillion: 1.5,
    outputPricePerMillion: 7.5,
    cachedInputPricePerMillion: 0.075,
    batchDiscount: 0.5,
    sourceUrl: "https://cloud.google.com/model-garden/pricing",
    lastVerified: "2026-12-18",
  },

  // MISTRAL
  {
    provider: "Mistral",
    model: "mistral-large-4-0",
    tier: "flagship",
    inputPricePerMillion: 0.7,
    outputPricePerMillion: 2.1,
    cachedInputPricePerMillion: 0.07,
    batchDiscount: 0.5,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    lastVerified: "2026-12-18",
  },
  {
    provider: "Mistral",
    model: "mistral-small-2603",
    tier: "mid",
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.6,
    cachedInputPricePerMillion: 0.015,
    batchDiscount: 0.5,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    lastVerified: "2026-12-18",
  },
  {
    provider: "Mistral",
    model: "ministral-3b-2512",
    tier: "small",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.1,
    cachedInputPricePerMillion: 0.01,
    batchDiscount: 0.5,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    lastVerified: "2026-12-18",
  },

  // DEEPSEEK
  {
    provider: "DeepSeek",
    model: "deepseek-v4-pro",
    tier: "flagship",
    inputPricePerMillion: 1.32,
    outputPricePerMillion: 3.96,
    cachedInputPricePerMillion: 0.044,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    lastVerified: "2026-12-18",
  },
  {
    provider: "DeepSeek",
    model: "deepseek-flash",
    tier: "small",
    inputPricePerMillion: 0.3,
    outputPricePerMillion: 1.2,
    cachedInputPricePerMillion: 0.006,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    lastVerified: "2026-12-18",
  },

  // GROQ - HOSTED OPEN-WEIGHT MODELS
  {
    provider: "Groq",
    model: "openai/gpt-oss-120b",
    tier: "flagship",
    inputPricePerMillion: 0.33,
    outputPricePerMillion: 0.71,
    cachedInputPricePerMillion: 0.17,
    sourceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
    lastVerified: "2026-12-18",
  },
  {
    provider: "Groq",
    model: "openai/gpt-oss-20b",
    tier: "mid",
    inputPricePerMillion: 0.17,
    outputPricePerMillion: 0.36,
    cachedInputPricePerMillion: 0.09,
    sourceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    lastVerified: "2026-12-18",
  },
  {
    provider: "Groq",
    model: "llama-3.2-1b-preview",
    tier: "small",
    inputPricePerMillion: 0.04,
    outputPricePerMillion: 0.04,
    sourceUrl: "https://console.groq.com/docs/model/llama-3.2-1b-preview",
    lastVerified: "2026-12-18",
  },
];
