import { describe, it, expect } from "vitest";
import { getModelRecommendations } from "./modelRecommendation.js";
import type { Workload } from "./costEngine.js";
import { modelTaskSuitability } from "../data/modelTaskSuitability.js";

const workload: Workload = {
  provider: "OpenAI",
  model: "gpt-6.3-astra",
  requests_per_month: 1000,
  avg_input_tokens: 1000,
  avg_output_tokens: 500,
  repeated_prefix_share: 50,
  batch_eligible_share: 50,
  task_type: "chat",
  quality_requirement: "good enough is fine",
};

describe("Model Recommendation Engine", () => {
  it("recommends mid and small models for good enough quality", () => {
    const recommendations = getModelRecommendations(workload);

    expect(recommendations.length).toBeGreaterThan(0);
    expect(recommendations.some((item) => item.provider !== "OpenAI")).toBe(
      true,
    );
    expect(
      recommendations.every(
        (item) => item.tier === "mid" || item.tier === "small",
      ),
    ).toBe(true);
  });

  it("recommends only flagship models when frontier quality is required", () => {
    const recommendations = getModelRecommendations({
      ...workload,
      quality_requirement: "must stay frontier",
    });

    expect(recommendations.every((item) => item.tier === "flagship")).toBe(
      true,
    );
  });

  it("returns only small-tier recommendations when cheapest quality is required", () => {
    const recommendations = getModelRecommendations({
      ...workload,
      model: "gpt-6-luna",
      quality_requirement: "cheapest that works",
    });

    expect(recommendations.every((item) => item.tier === "small")).toBe(true);
  });

  it("sorts recommendations by estimated monthly cost", () => {
    const recommendations = getModelRecommendations(workload);

    for (let i = 0; i < recommendations.length - 1; i++) {
      const current = recommendations[i];
      const next = recommendations[i + 1];

      if (current && next) {
        expect(current.estimatedMonthlyCost).toBeLessThanOrEqual(
          next.estimatedMonthlyCost,
        );
      }
    }
  });

  it("does not recommend models that cost more than the current model", () => {
    const recommendations = getModelRecommendations(workload);

    expect(
      recommendations.every(
        (item) => item.estimatedMonthlyCost < item.currentMonthlyCost,
      ),
    ).toBe(true);
  });

  it("returns empty task evidence when benchmark data is unavailable", () => {
    const recommendations = getModelRecommendations(workload);

    expect(recommendations.length).toBeGreaterThan(0);

    expect(
      recommendations.every((item) => item.taskEvidence.length === 0),
    ).toBe(true);
  });

  it("returns benchmark evidence when available for a recommended model", () => {
    const initialRecommendations = getModelRecommendations(workload);
    const target = initialRecommendations[0];

    expect(target).toBeDefined();

    if (!target) return;

    const evidence = {
      benchmark: "Test Benchmark",
      score: 85,
      metric: "Accuracy (%)",
      sourceUrl: "https://example.com/benchmark",
      verifiedAt: "2026-12-18",
    };

    modelTaskSuitability.push({
      provider: target.provider,
      model: target.model,
      taskScores: {
        chat: [evidence],
      },
    });

    try {
      const recommendations = getModelRecommendations(workload);
      const result = recommendations.find(
        (item) =>
          item.model === target.model && item.provider === target.provider,
      );

      expect(result?.taskEvidence).toEqual([evidence]);
    } finally {
      modelTaskSuitability.pop();
    }
  });
});
