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
export const modelTaskSuitability: ModelTaskSuitability[] = [];
