import { modelPricing } from "../data/modelPricing.js";

export interface Workload {
  provider: string;
  model: string;
  requests_per_month: number;
  avg_input_tokens: number;
  avg_output_tokens: number;
  repeated_prefix_share: number;
  batch_eligible_share: number;
  quality_requirement:
    | "must stay frontier"
    | "good enough is fine"
    | "cheapest that works";
  task_type:
    | "chat"
    | "classification/extraction"
    | "summarisation"
    | "code generation"
    | "RAG/Q&A"
    | "agentic/multi-step";
}

const validateWorkload = (workload: Workload): void => {
  const numericFields = [
    workload.requests_per_month,
    workload.avg_input_tokens,
    workload.avg_output_tokens,
    workload.repeated_prefix_share,
    workload.batch_eligible_share,
  ];

  if (numericFields.some((value) => !Number.isFinite(value) || value < 0)) {
    throw new Error("Workload values must be valid non-negative numbers");
  }

  if (
    workload.repeated_prefix_share > 100 ||
    workload.batch_eligible_share > 100
  ) {
    throw new Error("Workload percentages cannot exceed 100");
  }
};

export const calculateCurrentCost = (workload: Workload): number => {
  validateWorkload(workload);
  const pricing = modelPricing.find(
    (item) =>
      item.provider.toLowerCase() === workload.provider.toLowerCase() &&
      item.model === workload.model,
  );

  if (!pricing) {
    throw new Error(
      `Pricing not found for ${workload.provider} - ${workload.model}`,
    );
  }

  const inputCost =
    (workload.requests_per_month *
      workload.avg_input_tokens *
      pricing.inputPricePerMillion) /
    1_000_000;

  const outputCost =
    (workload.requests_per_month *
      workload.avg_output_tokens *
      pricing.outputPricePerMillion) /
    1_000_000;

  return Number((inputCost + outputCost).toFixed(6));
};

export const calculateTotalCurrentCost = (workloads: Workload[]): number => {
  const total = workloads.reduce(
    (sum, workload) => sum + calculateCurrentCost(workload),
    0,
  );

  return Number(total.toFixed(2));
};

export const calculateCachingSavings = (workload: Workload): number => {
  const pricing = modelPricing.find(
    (item) =>
      item.provider.toLowerCase() === workload.provider.toLowerCase() &&
      item.model === workload.model,
  );

  if (!pricing) {
    throw new Error(
      `Pricing not found for ${workload.provider} - ${workload.model}`,
    );
  }

  if (pricing.cachedInputPricePerMillion === undefined) {
    return 0;
  }

  const repeatedTokens =
    workload.avg_input_tokens * (workload.repeated_prefix_share / 100);

  const savings =
    (workload.requests_per_month *
      repeatedTokens *
      (pricing.inputPricePerMillion - pricing.cachedInputPricePerMillion)) /
    1_000_000;

  return Number(Math.max(0, savings).toFixed(6));
};

export const calculateBatchSavings = (
  workload: Workload,
  remainingCost: number,
): number => {
  const pricing = modelPricing.find(
    (item) =>
      item.provider.toLowerCase() === workload.provider.toLowerCase() &&
      item.model === workload.model,
  );

  if (!pricing) {
    throw new Error(
      `Pricing not found for ${workload.provider} - ${workload.model}`,
    );
  }

  if (pricing.batchDiscount === undefined) {
    return 0;
  }

  const eligibleShare = workload.batch_eligible_share / 100;

  const savings = remainingCost * eligibleShare * pricing.batchDiscount;

  return Number(Math.max(0, savings).toFixed(6));
};
export const calculateCommittedCapacitySavings = (
  remainingCost: number,
): number => {
  if (!Number.isFinite(remainingCost) || remainingCost < 0) {
    throw new Error("Remaining cost must be a valid non-negative number");
  }

  return Number((remainingCost * 0.2).toFixed(6));
};

export const calculateOptimizedCost = (workload: Workload) => {
  const currentCost = calculateCurrentCost(workload);

  // 1. Apply prompt caching savings
  const cachingSavings = calculateCachingSavings(workload);
  const afterCaching = Math.max(0, currentCost - cachingSavings);

  // 2. Apply batch savings to the remaining cost
  const batchSavings = calculateBatchSavings(workload, afterCaching);
  const afterBatch = Math.max(0, afterCaching - batchSavings);

  // 3. Apply committed-capacity discount
  const committedSavings = calculateCommittedCapacitySavings(afterBatch);

  const optimizedCost = Math.max(0, afterBatch - committedSavings);

  return {
    currentCost: Number(currentCost.toFixed(6)),
    cachingSavings: Number(cachingSavings.toFixed(6)),
    batchSavings: Number(batchSavings.toFixed(6)),
    committedSavings: Number(committedSavings.toFixed(6)),
    optimizedCost: Number(optimizedCost.toFixed(6)),
    totalSavings: Number((currentCost - optimizedCost).toFixed(6)),
  };
};
export const calculateTotalOptimizedCost = (workloads: Workload[]) => {
  const results = workloads.map(calculateOptimizedCost);

  const total = {
    currentCost: 0,
    cachingSavings: 0,
    batchSavings: 0,
    committedSavings: 0,
    optimizedCost: 0,
    totalSavings: 0,
  };

  results.forEach((result) => {
    total.currentCost += result.currentCost;
    total.cachingSavings += result.cachingSavings;
    total.batchSavings += result.batchSavings;
    total.committedSavings += result.committedSavings;
    total.optimizedCost += result.optimizedCost;
    total.totalSavings += result.totalSavings;
  });

  return Object.fromEntries(
    Object.entries(total).map(([key, value]) => [
      key,
      Number(value.toFixed(2)),
    ]),
  );
};
