export type NavSection = "overview" | "workloads" | "pricing" | "reports";

export type TimeRange = "7d" | "30d" | "90d";

export interface SummaryMetric {
  id: string;
  label: string;
  value: string;
  sublabel: string;
  delta: string;
  deltaTone: "positive" | "negative" | "neutral";
  accent: "indigo" | "emerald" | "sky" | "violet";
}

export interface WorkloadItem {
  id: string;
  name: string;
  description: string;
  currentModel: string;
  recommendedModel: string;
  monthlyRequests: number;
  avgTokensPerRequest: number;
  monthlySpend: number;
  estimatedSavings: number;
  status: "needs-review" | "optimized" | "high-impact";
}

export interface AiAnalysisResult {
  workloadName: string;
  detectedPattern: string;
  currentModel: string;
  recommendedModel: string;
  estimatedMonthlySpend: number;
  projectedSavings: number;
  savingsPercent: number;
  confidence: string;
  recommendations: string[];
  avgTokensPerRequest: number;
  monthlyRequests: number;
}

export interface SpendDataPoint {
  label: string;
  currentSpend: number;
  optimizedSpend: number;
  requestsK: number;
}

export interface ModelBreakdownItem {
  model: string;
  provider: string;
  monthlySpend: number;
  sharePercent: number;
  requestsLabel: string;
  savingsOpportunity: number;
  colorClass: string;
}

export interface ModelPricingEntry {
  id: string;
  model: string;
  provider: string;
  inputPerMillion: number;
  outputPerMillion: number;
  contextWindow: string;
  latencyTier: "Ultra-fast" | "Fast" | "Balanced" | "Reasoning";
  costTier: "Economy" | "Balanced" | "Frontier";
  recommendedFor: string;
}

export interface OptimizationReport {
  id: string;
  title: string;
  generatedAt: string;
  scope: string;
  identifiedSavings: number;
  status: "Ready" | "Scheduled";
  highlights: string[];
}
