import { describe, expect, it } from "vitest";
import { analyzeWorkloadsPayload } from "./analysisRoutes.js";

describe("Analysis Routes Payload Helper", () => {
  it("calculates optimization breakdown and recommendations for valid workloads", () => {
    const response = analyzeWorkloadsPayload([
      {
        provider: "OpenAI",
        model: "gpt-6.3-astra",
        requests_per_month: 10000,
        avg_input_tokens: 1000,
        avg_output_tokens: 500,
        repeated_prefix_share: 50,
        batch_eligible_share: 40,
        quality_requirement: "good enough is fine",
        task_type: "chat",
      },
    ]);

    expect(response.status).toBe(200);
    if ("workloads" in response.body && response.body.totals) {
      expect(response.body.workloads).toHaveLength(1);
      expect(response.body.workloads[0]?.optimization.currentCost).toBeGreaterThan(0);
      expect(response.body.workloads[0]?.recommendations.length).toBeGreaterThan(0);
      expect(response.body.totals.annualSavings).toBeCloseTo(
        Number((response.body.totals.totalSavings * 12).toFixed(2)),
      );
    }
  });

  it("rejects empty or invalid workloads", () => {
    expect(analyzeWorkloadsPayload([]).status).toBe(400);
    expect(
      analyzeWorkloadsPayload([
        {
          provider: "OpenAI",
          model: "gpt-6.3-astra",
          requests_per_month: -5,
          avg_input_tokens: 1000,
          avg_output_tokens: 500,
          repeated_prefix_share: 20,
          batch_eligible_share: 20,
          quality_requirement: "good enough is fine",
          task_type: "chat",
        },
      ]).status,
    ).toBe(400);
  });

  it("returns 400 when pricing is missing for an unsupported model", () => {
    const response = analyzeWorkloadsPayload([
      {
        provider: "OpenAI",
        model: "nonexistent-model",
        requests_per_month: 1000,
        avg_input_tokens: 500,
        avg_output_tokens: 200,
        repeated_prefix_share: 10,
        batch_eligible_share: 10,
        quality_requirement: "good enough is fine",
        task_type: "chat",
      },
    ]);

    expect(response.status).toBe(400);
    expect("error" in response.body).toBe(true);
  });
});
