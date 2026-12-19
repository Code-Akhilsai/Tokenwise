import { modelPricing } from "../data/modelPricing.js";
import {
  modelTaskSuitability,
  type WorkloadTask,
} from "../data/modelTaskSuitability.js";
import { calculateCurrentCost, type Workload } from "./costEngine.js";

export const getModelRecommendations = (workload: Workload) => {
  const allowedTiers = {
    "must stay frontier": ["flagship"],
    "good enough is fine": ["mid", "small"],
    "cheapest that works": ["small"],
  };

  const currentCost = calculateCurrentCost(workload);

  return modelPricing
    .filter(
      (item) =>
        !(
          item.provider.toLowerCase() === workload.provider.toLowerCase() &&
          item.model === workload.model
        ) && allowedTiers[workload.quality_requirement].includes(item.tier),
    )
    .map((item) => {
      const estimatedMonthlyCost = calculateCurrentCost({
        ...workload,
        provider: item.provider,
        model: item.model,
      });

      const suitability = modelTaskSuitability.find(
        (entry) =>
          entry.provider.toLowerCase() === item.provider.toLowerCase() &&
          entry.model === item.model,
      );

      const taskEvidence =
        suitability?.taskScores[workload.task_type as WorkloadTask] ?? [];

      return {
        ...item,
        currentMonthlyCost: currentCost,
        estimatedMonthlyCost,
        monthlySavings: Number((currentCost - estimatedMonthlyCost).toFixed(6)),
        taskEvidence,
        hasBenchmarkEvidence: taskEvidence.length > 0,
      };
    })
    .filter((item) => item.estimatedMonthlyCost < currentCost)
    .sort((a, b) => a.estimatedMonthlyCost - b.estimatedMonthlyCost);
};
