import { describe, expect, it } from "vitest";
import { validateReportPayload, validateShareId } from "./reportRoutes.js";

describe("Report Routes Validation", () => {
  it("accepts a valid report payload", () => {
    const result = validateReportPayload({
      workload_data: [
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
      ],
      current_monthly_spend: 280,
      optimized_monthly_spend: 154.88,
      monthly_savings: 125.12,
      annual_savings: 1501.44,
    });

    expect(result.ok).toBe(true);
  });

  it("accepts all supported providers", () => {
    const supportedProviders = [
      "OpenAI",
      "Anthropic",
      "Google",
      "Mistral",
      "DeepSeek",
      "Groq",
    ];

    for (const provider of supportedProviders) {
      const result = validateReportPayload({
        workload_data: [
          {
            provider,
            model: "gpt-6.3-astra",
            requests_per_month: 10000,
            avg_input_tokens: 1000,
            avg_output_tokens: 500,
            repeated_prefix_share: 50,
            batch_eligible_share: 40,
            quality_requirement: "good enough is fine",
            task_type: "chat",
          },
        ],
        current_monthly_spend: 280,
        optimized_monthly_spend: 154.88,
        monthly_savings: 125.12,
        annual_savings: 1501.44,
      });

      expect(result.ok).toBe(true);
    }
  });

  it("rejects unsupported providers", () => {
    const invalidProviders = ["InvalidProvider", "Cohere", "", "   "];

    for (const provider of invalidProviders) {
      const result = validateReportPayload({
        workload_data: [
          {
            provider,
            model: "gpt-6.3-astra",
            requests_per_month: 10000,
            avg_input_tokens: 1000,
            avg_output_tokens: 500,
            repeated_prefix_share: 50,
            batch_eligible_share: 40,
            quality_requirement: "good enough is fine",
            task_type: "chat",
          },
        ],
        current_monthly_spend: 280,
        optimized_monthly_spend: 154.88,
        monthly_savings: 125.12,
        annual_savings: 1501.44,
      });

      expect(result.ok).toBe(false);
    }
  });

  it("rejects empty workloads or negative spend", () => {
    expect(
      validateReportPayload({
        workload_data: [],
        current_monthly_spend: 0,
        optimized_monthly_spend: 0,
        monthly_savings: 0,
        annual_savings: 0,
      }).ok,
    ).toBe(false);

    expect(
      validateReportPayload({
        workload_data: [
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
        ],
        current_monthly_spend: -10,
        optimized_monthly_spend: 0,
        monthly_savings: 0,
        annual_savings: 0,
      }).ok,
    ).toBe(false);
  });
});

describe("Share ID validation", () => {
  it("accepts a valid share ID", () => {
    expect(validateShareId("rpt_abc123xyz")).toBe(true);
    expect(validateShareId("  spaced  ")).toBe(true);
  });

  it("rejects empty or whitespace-only share IDs", () => {
    expect(validateShareId("")).toBe(false);
    expect(validateShareId("   ")).toBe(false);
  });

  it("rejects non-string share IDs", () => {
    expect(validateShareId(null)).toBe(false);
    expect(validateShareId(undefined)).toBe(false);
    expect(validateShareId(123)).toBe(false);
    expect(validateShareId({})).toBe(false);
  });
});
