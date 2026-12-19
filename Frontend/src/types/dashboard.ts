export type NavSection = "overview" | "workloads" | "pricing" | "reports";

export type TimeRange = "7d" | "30d" | "90d";

export type TaskType =
  | "chat"
  | "classification/extraction"
  | "summarisation"
  | "code generation"
  | "RAG/Q&A"
  | "agentic/multi-step";

export type QualityRequirement =
  | "must stay frontier"
  | "good enough is fine"
  | "cheapest that works";

export interface SummaryMetric {
  id: string;
  label: string;
  value: string;
  sublabel: string;
  delta: string;
  deltaTone: "positive" | "negative" | "neutral";
  accent: "indigo" | "emerald" | "sky" | "violet";
}

export interface BackendModelPricing {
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

export interface BackendWorkload {
  provider: string;
  model: string;
  requests_per_month: number;
  avg_input_tokens: number;
  avg_output_tokens: number;
  repeated_prefix_share: number;
  batch_eligible_share: number;
  quality_requirement: QualityRequirement;
  task_type: TaskType;
}

export interface IntakeWorkloadDraft {
  provider: string | null;
  model: string | null;
  requests_per_month: number | null;
  avg_input_tokens: number | null;
  avg_output_tokens: number | null;
  repeated_prefix_share: number | null;
  batch_eligible_share: number | null;
  quality_requirement: QualityRequirement | null;
  task_type: TaskType | null;
}

export interface CostBreakdown {
  currentCost: number;
  cachingSavings: number;
  batchSavings: number;
  committedSavings: number;
  optimizedCost: number;
  totalSavings: number;
}

export interface BenchmarkEvidence {
  benchmark: string;
  score: number;
  metric: string;
  sourceUrl: string;
  verifiedAt: string;
}

export interface ModelRecommendation {
  provider: string;
  model: string;
  tier: "flagship" | "mid" | "small";
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  cachedInputPricePerMillion?: number;
  batchDiscount?: number;
  sourceUrl: string;
  lastVerified: string;
  currentMonthlyCost: number;
  estimatedMonthlyCost: number;
  monthlySavings: number;
  hasBenchmarkEvidence?: boolean;
  taskEvidence?: {
    benchmark: string;
    score: number;
    metric: string;
    sourceUrl: string;
    verifiedAt: string;
  }[];
}

export interface AnalyzedWorkloadEntry {
  workload: BackendWorkload;
  optimization: CostBreakdown;
  recommendations: ModelRecommendation[];
}

export interface AnalysisTotals {
  currentCost: number;
  cachingSavings: number;
  batchSavings: number;
  committedSavings: number;
  optimizedCost: number;
  totalSavings: number;
  annualSavings: number;
}

export interface AnalyzeResponse {
  workloads: AnalyzedWorkloadEntry[];
  totals: AnalysisTotals;
}

export interface WorkloadItem extends BackendWorkload {
  id: string;
  label?: string;
  optimization?: CostBreakdown;
  recommendations?: ModelRecommendation[];
  isSample?: boolean;
}

export interface SavedReport {
  id?: string;
  share_id: string;
  workload_data: BackendWorkload[];
  current_monthly_spend: number;
  optimized_monthly_spend: number;
  monthly_savings: number;
  annual_savings: number;
  created_at?: string;
}

export interface LeadCapturePayload {
  share_id: string;
  email: string;
  company_name?: string;
  role?: string;
  monthly_spend_band?: string;
}
