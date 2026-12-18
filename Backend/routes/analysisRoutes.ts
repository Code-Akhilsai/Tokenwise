import { Router } from "express";
import { modelPricing } from "../data/modelPricing.js";
import {
  calculateOptimizedCost,
  calculateTotalOptimizedCost,
  type Workload,
} from "../services/costEngine.js";
import { getModelRecommendations } from "../services/modelRecommendation.js";

const router = Router();

const VALID_TASK_TYPES = new Set<Workload["task_type"]>([
  "chat",
  "classification/extraction",
  "summarisation",
  "code generation",
  "RAG/Q&A",
  "agentic/multi-step",
]);

const VALID_QUALITY_REQUIREMENTS = new Set<Workload["quality_requirement"]>([
  "must stay frontier",
  "good enough is fine",
  "cheapest that works",
]);

function isValidWorkload(value: unknown): value is Workload {
  if (!value || typeof value !== "object") return false;
  const w = value as Record<string, unknown>;

  if (
    typeof w.provider !== "string" ||
    w.provider.trim().length === 0 ||
    typeof w.model !== "string" ||
    w.model.trim().length === 0
  ) {
    return false;
  }

  const nonNegativeNumbers = [
    w.requests_per_month,
    w.avg_input_tokens,
    w.avg_output_tokens,
    w.repeated_prefix_share,
    w.batch_eligible_share,
  ];

  if (
    nonNegativeNumbers.some(
      (num) => typeof num !== "number" || !Number.isFinite(num) || num < 0,
    )
  ) {
    return false;
  }

  if (
    (w.repeated_prefix_share as number) > 100 ||
    (w.batch_eligible_share as number) > 100
  ) {
    return false;
  }

  if (
    typeof w.task_type !== "string" ||
    !VALID_TASK_TYPES.has(w.task_type as Workload["task_type"])
  ) {
    return false;
  }

  if (
    typeof w.quality_requirement !== "string" ||
    !VALID_QUALITY_REQUIREMENTS.has(
      w.quality_requirement as Workload["quality_requirement"],
    )
  ) {
    return false;
  }

  return true;
}

export const analyzeWorkloadsPayload = (workloads: unknown) => {
  if (!Array.isArray(workloads) || workloads.length === 0) {
    return {
      status: 400 as const,
      body: { error: "At least one workload is required" },
    };
  }

  if (!workloads.every(isValidWorkload)) {
    return {
      status: 400 as const,
      body: { error: "Invalid workload data" },
    };
  }

  try {
    const analyzedWorkloads = workloads.map((workload) => {
      const optimization = calculateOptimizedCost(workload);
      const recommendations = getModelRecommendations(workload);
      return {
        workload,
        optimization,
        recommendations,
      };
    });

    const rawTotals = calculateTotalOptimizedCost(workloads);
    const currentCost = rawTotals["currentCost"] ?? 0;
    const cachingSavings = rawTotals["cachingSavings"] ?? 0;
    const batchSavings = rawTotals["batchSavings"] ?? 0;
    const committedSavings = rawTotals["committedSavings"] ?? 0;
    const optimizedCost = rawTotals["optimizedCost"] ?? 0;
    const totalSavings = rawTotals["totalSavings"] ?? 0;
    const annualSavings = Number((totalSavings * 12).toFixed(2));

    return {
      status: 200 as const,
      body: {
        workloads: analyzedWorkloads,
        totals: {
          currentCost,
          cachingSavings,
          batchSavings,
          committedSavings,
          optimizedCost,
          totalSavings,
          annualSavings,
        },
      },
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to analyze workloads";
    return {
      status: 400 as const,
      body: { error: message },
    };
  }
};

router.get("/models", (_req, res) => {
  return res.status(200).json({ models: modelPricing });
});

router.post("/analyze", (req, res) => {
  const { workloads } = req.body ?? {};
  const result = analyzeWorkloadsPayload(workloads);
  return res.status(result.status).json(result.body);
});

export default router;
