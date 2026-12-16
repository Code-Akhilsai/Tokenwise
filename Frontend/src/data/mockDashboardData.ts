import type {
  AiAnalysisResult,
  ModelBreakdownItem,
  ModelPricingEntry,
  OptimizationReport,
  SpendDataPoint,
  SummaryMetric,
  TimeRange,
  WorkloadItem,
} from "../types/dashboard";

export const BASE_SUMMARY_METRICS: SummaryMetric[] = [
  {
    id: "spend",
    label: "Monthly API Spend",
    value: "$4,820",
    sublabel: "Projected billing cycle",
    delta: "+8.4% vs last mo",
    deltaTone: "negative",
    accent: "indigo",
  },
  {
    id: "savings",
    label: "Potential Savings",
    value: "$1,940",
    sublabel: "~40.2% cost reduction",
    delta: "3 quick wins ready",
    deltaTone: "positive",
    accent: "emerald",
  },
  {
    id: "requests",
    label: "Requests per Month",
    value: "2.48M",
    sublabel: "Avg 1,420 tokens / req",
    delta: "+14.2% throughput",
    deltaTone: "neutral",
    accent: "sky",
  },
  {
    id: "models",
    label: "Models Used",
    value: "6",
    sublabel: "Across 3 LLM providers",
    delta: "2 oversized tiers",
    deltaTone: "neutral",
    accent: "violet",
  },
];

export const SPEND_SERIES_BY_RANGE: Record<TimeRange, SpendDataPoint[]> = {
  "7d": [
    { label: "Mon", currentSpend: 148, optimizedSpend: 91, requestsK: 76 },
    { label: "Tue", currentSpend: 162, optimizedSpend: 98, requestsK: 84 },
    { label: "Wed", currentSpend: 174, optimizedSpend: 103, requestsK: 91 },
    { label: "Thu", currentSpend: 169, optimizedSpend: 99, requestsK: 87 },
    { label: "Fri", currentSpend: 185, optimizedSpend: 109, requestsK: 96 },
    { label: "Sat", currentSpend: 121, optimizedSpend: 74, requestsK: 62 },
    { label: "Sun", currentSpend: 134, optimizedSpend: 80, requestsK: 68 },
  ],
  "30d": [
    { label: "Wk 1", currentSpend: 1080, optimizedSpend: 660, requestsK: 550 },
    { label: "Wk 2", currentSpend: 1190, optimizedSpend: 710, requestsK: 605 },
    { label: "Wk 3", currentSpend: 1245, optimizedSpend: 740, requestsK: 642 },
    { label: "Wk 4", currentSpend: 1305, optimizedSpend: 770, requestsK: 683 },
  ],
  "90d": [
    { label: "Jul", currentSpend: 3890, optimizedSpend: 2410, requestsK: 1980 },
    { label: "Aug", currentSpend: 4210, optimizedSpend: 2560, requestsK: 2150 },
    { label: "Sep", currentSpend: 4460, optimizedSpend: 2690, requestsK: 2290 },
    { label: "Oct", currentSpend: 4590, optimizedSpend: 2740, requestsK: 2350 },
    { label: "Nov", currentSpend: 4710, optimizedSpend: 2810, requestsK: 2410 },
    { label: "Dec", currentSpend: 4820, optimizedSpend: 2880, requestsK: 2480 },
  ],
};

export const MODEL_BREAKDOWN: ModelBreakdownItem[] = [
  {
    model: "claude-3.7-sonnet",
    provider: "Anthropic",
    monthlySpend: 2040,
    sharePercent: 42,
    requestsLabel: "640K req/mo",
    savingsOpportunity: 890,
    colorClass: "bg-indigo-600",
  },
  {
    model: "gpt-4o",
    provider: "OpenAI",
    monthlySpend: 1580,
    sharePercent: 33,
    requestsLabel: "710K req/mo",
    savingsOpportunity: 680,
    colorClass: "bg-sky-500",
  },
  {
    model: "gemini-2.5-pro",
    provider: "Google",
    monthlySpend: 720,
    sharePercent: 15,
    requestsLabel: "390K req/mo",
    savingsOpportunity: 260,
    colorClass: "bg-violet-500",
  },
  {
    model: "gpt-4o-mini / flash",
    provider: "Multi-provider",
    monthlySpend: 480,
    sharePercent: 10,
    requestsLabel: "740K req/mo",
    savingsOpportunity: 110,
    colorClass: "bg-emerald-500",
  },
];

export const AI_PROMPT_PRESETS: { label: string; prompt: string }[] = [
  {
    label: "Support RAG Chatbot",
    prompt:
      "Customer support chatbot handling ~850,000 requests/month using GPT-4o. Average prompt is 2,200 tokens (system instructions + 5 retrieved KB chunks) and 320 output tokens for ticket replies and FAQ answers.",
  },
  {
    label: "PR Code Review Agent",
    prompt:
      "Automated GitHub PR reviewer running claude-3.7-sonnet on 120,000 diffs/month. Each diff averages 4,800 input tokens and 650 output tokens for structured JSON lint comments.",
  },
  {
    label: "Email & Invoice Classifier",
    prompt:
      "High-volume webhook pipeline classifying 1.4M emails/month into 12 categories with JSON extraction using gpt-4o. Average 950 input tokens and 90 output tokens.",
  },
];

export function generateMockAiAnalysis(rawPrompt: string): AiAnalysisResult {
  const lower = rawPrompt.toLowerCase();

  if (lower.includes("code") || lower.includes("pr") || lower.includes("diff") || lower.includes("claude")) {
    return {
      workloadName: "PR Code Review Agent",
      detectedPattern: "Large static rubric + structured JSON diff analysis",
      currentModel: "claude-3.7-sonnet",
      recommendedModel: "claude-3.5-haiku + prompt cache",
      estimatedMonthlySpend: 1940,
      projectedSavings: 1120,
      savingsPercent: 58,
      confidence: "94% match",
      avgTokensPerRequest: 5450,
      monthlyRequests: 120000,
      recommendations: [
        "Enable prefix caching on the 1,800-token review rubric (-62% input cost).",
        "Route formatting & style-only diffs to claude-3.5-haiku; escalate security diffs to sonnet.",
        "Compact JSON schema keys to trim output generation by ~22%.",
      ],
    };
  }

  if (lower.includes("classif") || lower.includes("email") || lower.includes("invoice") || lower.includes("extract")) {
    return {
      workloadName: "Email & Invoice Classifier",
      detectedPattern: "Deterministic classification & schema extraction",
      currentModel: "gpt-4o",
      recommendedModel: "gemini-2.5-flash",
      estimatedMonthlySpend: 1620,
      projectedSavings: 1380,
      savingsPercent: 85,
      confidence: "97% match",
      avgTokensPerRequest: 1040,
      monthlyRequests: 1400000,
      recommendations: [
        "Downgrade fixed-taxonomy classification from gpt-4o to gemini-2.5-flash with zero accuracy loss.",
        "Use strict response_schema to eliminate verbose preamble tokens.",
        "Batch non-urgent webhook payloads for an extra 50% off-peak discount.",
      ],
    };
  }

  return {
    workloadName: "Customer Support RAG Pipeline",
    detectedPattern: "Repetitive system prompt + multi-chunk RAG context",
    currentModel: "gpt-4o",
    recommendedModel: "gpt-4o-mini + semantic cache",
    estimatedMonthlySpend: 2150,
    projectedSavings: 1460,
    savingsPercent: 68,
    confidence: "92% match",
    avgTokensPerRequest: 2520,
    monthlyRequests: 850000,
    recommendations: [
      "Route tier-1 FAQ & order-status queries (74% of volume) to gpt-4o-mini.",
      "Cache recurring top-30 support intents at the semantic gateway layer.",
      "Trim RAG chunk overlap from 5 chunks to top-3 reranked passages (-34% input tokens).",
    ],
  };
}

export const SAMPLE_WORKLOADS: WorkloadItem[] = [
  {
    id: "wl-support-rag",
    name: "Customer Support RAG",
    description: "Helpdesk triage & grounded KB replies",
    currentModel: "gpt-4o",
    recommendedModel: "gpt-4o-mini",
    monthlyRequests: 850000,
    avgTokensPerRequest: 2400,
    monthlySpend: 2140,
    estimatedSavings: 1320,
    status: "high-impact",
  },
  {
    id: "wl-pr-review",
    name: "PR Diff Reviewer",
    description: "Automated static review & security checks",
    currentModel: "claude-3.7-sonnet",
    recommendedModel: "claude-3.5-haiku (tiered)",
    monthlyRequests: 145000,
    avgTokensPerRequest: 4800,
    monthlySpend: 1580,
    estimatedSavings: 490,
    status: "needs-review",
  },
  {
    id: "wl-doc-embed",
    name: "Webhook JSON Extractor",
    description: "Structured entity parsing for CRM sync",
    currentModel: "gemini-2.5-flash",
    recommendedModel: "gemini-2.5-flash",
    monthlyRequests: 1485000,
    avgTokensPerRequest: 780,
    monthlySpend: 390,
    estimatedSavings: 45,
    status: "optimized",
  },
];

export const MODEL_PRICING_CATALOG: ModelPricingEntry[] = [
  {
    id: "gpt-4o",
    model: "gpt-4o",
    provider: "OpenAI",
    inputPerMillion: 2.5,
    outputPerMillion: 10.0,
    contextWindow: "128K",
    latencyTier: "Balanced",
    costTier: "Frontier",
    recommendedFor: "Complex multi-step reasoning & multimodal inputs",
  },
  {
    id: "gpt-4o-mini",
    model: "gpt-4o-mini",
    provider: "OpenAI",
    inputPerMillion: 0.15,
    outputPerMillion: 0.6,
    contextWindow: "128K",
    latencyTier: "Ultra-fast",
    costTier: "Economy",
    recommendedFor: "RAG synthesis, classification, high-volume chat",
  },
  {
    id: "claude-3.7-sonnet",
    model: "claude-3.7-sonnet",
    provider: "Anthropic",
    inputPerMillion: 3.0,
    outputPerMillion: 15.0,
    contextWindow: "200K",
    latencyTier: "Reasoning",
    costTier: "Frontier",
    recommendedFor: "Agentic coding, architectural planning, deep analysis",
  },
  {
    id: "claude-3.5-haiku",
    model: "claude-3.5-haiku",
    provider: "Anthropic",
    inputPerMillion: 0.8,
    outputPerMillion: 4.0,
    contextWindow: "200K",
    latencyTier: "Fast",
    costTier: "Balanced",
    recommendedFor: "Code linting, fast tool calling, low-latency assistants",
  },
  {
    id: "gemini-2.5-pro",
    model: "gemini-2.5-pro",
    provider: "Google",
    inputPerMillion: 1.25,
    outputPerMillion: 10.0,
    contextWindow: "1M",
    latencyTier: "Reasoning",
    costTier: "Frontier",
    recommendedFor: "Long-context repository & document reasoning",
  },
  {
    id: "gemini-2.5-flash",
    model: "gemini-2.5-flash",
    provider: "Google",
    inputPerMillion: 0.15,
    outputPerMillion: 0.6,
    contextWindow: "1M",
    latencyTier: "Ultra-fast",
    costTier: "Economy",
    recommendedFor: "High-throughput extraction, routing, long-context RAG",
  },
];

export const OPTIMIZATION_REPORTS: OptimizationReport[] = [
  {
    id: "rep-dec-audit",
    title: "Q4 Production LLM Spend & Routing Audit",
    generatedAt: "Dec 14, 2026",
    scope: "All production endpoints (2.48M req/mo)",
    identifiedSavings: 1940,
    status: "Ready",
    highlights: [
      "41% of gpt-4o prompts are single-turn classifications under 1K tokens.",
      "Prompt caching on system preambles saves ~$620/mo with zero code rewrite.",
    ],
  },
  {
    id: "rep-cache-hit",
    title: "Semantic & Prefix Cache Opportunity Brief",
    generatedAt: "Dec 09, 2026",
    scope: "RAG & Support workloads",
    identifiedSavings: 840,
    status: "Ready",
    highlights: [
      "Top 25 support queries account for 31% of total token generation.",
      "Chunk deduplication cuts average context payload from 2,850 to 1,720 tokens.",
    ],
  },
  {
    id: "rep-weekly-digest",
    title: "Weekly Anomaly & Token Drift Report",
    generatedAt: "Every Monday · 09:00 UTC",
    scope: "Automated slack & CSV export",
    identifiedSavings: 410,
    status: "Scheduled",
    highlights: [
      "Monitors sudden context-window bloat across staging and production keys.",
      "Flags new models offering ≥20% better cost-per-quality ratio.",
    ],
  },
];
