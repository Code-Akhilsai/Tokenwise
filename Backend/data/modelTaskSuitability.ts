export type WorkloadTask =
  | "chat"
  | "classification/extraction"
  | "summarisation"
  | "code generation"
  | "RAG/Q&A"
  | "agentic/multi-step";

export interface BenchmarkEvidence {
  benchmark: string;
  score: number;
  metric: string;
  sourceUrl: string;
  verifiedAt: string;
}

export interface ModelTaskSuitability {
  provider: string;
  model: string;
  taskScores: Partial<Record<WorkloadTask, BenchmarkEvidence[]>>;
}

const verifiedAt = "2026-12-19";

export const modelTaskSuitability: ModelTaskSuitability[] = [];
