import { describe, it, expect } from "vitest";
import {
  calculateCurrentCost,
  calculateCachingSavings,
  calculateCommittedCapacitySavings,
  calculateOptimizedCost,
} from "./costEngine.js";

const workload = {
  provider: "OpenAI",
  model: "gpt-6-luna",
  requests_per_month: 1000,
  avg_input_tokens: 1000,
  avg_output_tokens: 500,
  repeated_prefix_share: 50,
  batch_eligible_share: 50,
  quality_requirement: "good enough is fine",
  task_type: "chat",
} as const;

describe("Cost Engine", () => {
  it("calculates current monthly cost correctly", () => {
    expect(calculateCurrentCost(workload)).toBeCloseTo(0.35);
  });

  it("calculates prompt caching savings correctly", () => {
    expect(calculateCachingSavings(workload)).toBeCloseTo(0.045);
  });

  it("calculates committed capacity savings correctly", () => {
    expect(calculateCommittedCapacitySavings(100)).toBe(20);
  });

  it("calculates optimized cost without double-counting savings", () => {
    const result = calculateOptimizedCost(workload);

    expect(result.currentCost).toBe(0.35);
    expect(result.cachingSavings).toBe(0.045);
    expect(result.batchSavings).toBe(0.07625);
    expect(result.committedSavings).toBe(0.04575);
    expect(result.optimizedCost).toBe(0.183);
    expect(result.totalSavings).toBe(0.167);
  });
  it("throws an error when model pricing is missing", () => {
    expect(() =>
      calculateCurrentCost({
        ...workload,
        model: "unknown-model",
      }),
    ).toThrow("Pricing not found");
  });

  it("rejects invalid workload percentages", () => {
    expect(() =>
      calculateCurrentCost({
        ...workload,
        repeated_prefix_share: 150,
      }),
    ).toThrow("Workload percentages cannot exceed 100");
  });
});
