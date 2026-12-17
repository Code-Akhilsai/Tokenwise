import { GoogleGenAI } from "@google/genai";
import {
  reserveGeminiBudget,
  settleGeminiBudget,
} from "../services/budgetService.js";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});
const MAX_OUTPUT_TOKENS = 2048;
const calculateReservation = async (prompt: string) => {
  const tokenCount = await ai.models.countTokens({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
  });

  if (typeof tokenCount.totalTokens !== "number") {
    throw new Error("Unable to calculate input tokens");
  }

  const estimatedInputTokens = Math.ceil(tokenCount.totalTokens * 1.25);

  return (
    (estimatedInputTokens * INPUT_PRICE_PER_MILLION +
      MAX_OUTPUT_TOKENS * OUTPUT_PRICE_PER_MILLION) /
    1_000_000
  );
};
const INPUT_PRICE_PER_MILLION = 0.3;
const OUTPUT_PRICE_PER_MILLION = 2.5;

const validTaskTypes = [
  "chat",
  "classification/extraction",
  "summarisation",
  "code generation",
  "RAG/Q&A",
  "agentic/multi-step",
];

const validQualityRequirements = [
  "must stay frontier",
  "good enough is fine",
  "cheapest that works",
];

const validateWorkloads = (result: any) => {
  if (
    !result ||
    !Array.isArray(result.workload_data) ||
    result.workload_data.length === 0
  ) {
    throw new Error("Invalid workload response");
  }

  for (const workload of result.workload_data) {
    if (
      (workload.provider !== null && typeof workload.provider !== "string") ||
      (workload.model !== null && typeof workload.model !== "string")
    ) {
      throw new Error("Invalid provider or model");
    }

    const numericFields = [
      "requests_per_month",
      "avg_input_tokens",
      "avg_output_tokens",
      "repeated_prefix_share",
      "batch_eligible_share",
    ];

    for (const field of numericFields) {
      const value = workload[field];

      if (
        value !== null &&
        (typeof value !== "number" || !Number.isFinite(value) || value < 0)
      ) {
        throw new Error(`Invalid ${field}`);
      }
    }

    if (
      workload.repeated_prefix_share !== null &&
      workload.repeated_prefix_share > 100
    ) {
      throw new Error("Invalid repeated prefix percentage");
    }

    if (
      workload.batch_eligible_share !== null &&
      workload.batch_eligible_share > 100
    ) {
      throw new Error("Invalid batch percentage");
    }

    if (
      workload.task_type !== null &&
      !validTaskTypes.includes(workload.task_type)
    ) {
      throw new Error("Invalid task type");
    }

    if (
      workload.quality_requirement !== null &&
      !validQualityRequirements.includes(workload.quality_requirement)
    ) {
      throw new Error("Invalid quality requirement");
    }
  }

  return result;
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const generateWithRetry = async (prompt: string) => {
  return await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  });
};

export const extractWorkloads = async (description: string) => {
  const prompt = `
    Convert the following description into structured LLM workload data.

    Return ONLY valid JSON in this format:
    {
      "workload_data": [
        {
          "provider": "OpenAI",
          "model": "GPT-4o",
          "requests_per_month": 1000,
          "avg_input_tokens": 500,
          "avg_output_tokens": 200,
          "task_type": "chat",
          "quality_requirement": "good enough is fine",
          "repeated_prefix_share": 30,
          "batch_eligible_share": 20
        }
      ]
    }

    Allowed task_type values:
    chat, classification/extraction, summarisation,
    code generation, RAG/Q&A, agentic/multi-step.

    Allowed quality_requirement values:
    must stay frontier, good enough is fine,
    cheapest that works.

    Do not invent missing information.
    Use null for fields that cannot be inferred.
    Percentages must be between 0 and 100.

    Description:
    ${description}
  `;

  const reservedAmount = await calculateReservation(prompt);
  const reserved = await reserveGeminiBudget(reservedAmount);

  if (!reserved) {
    throw new Error("Daily AI budget exhausted. Please try again tomorrow.");
  }

  let response;

  try {
    response = await generateWithRetry(prompt);
  } catch (error) {
    await settleGeminiBudget(reservedAmount, 0);
    throw error;
  }

  const usage = response.usageMetadata;

  if (!usage) {
    await settleGeminiBudget(reservedAmount, reservedAmount);
    throw new Error("Gemini usage information is unavailable");
  }

  const inputTokens = usage.promptTokenCount ?? 0;
  const outputTokens =
    (usage.candidatesTokenCount ?? 0) + (usage.thoughtsTokenCount ?? 0);

  const actualCost =
    (inputTokens / 1_000_000) * INPUT_PRICE_PER_MILLION +
    (outputTokens / 1_000_000) * OUTPUT_PRICE_PER_MILLION;

  await settleGeminiBudget(reservedAmount, actualCost);

  if (!response.text) {
    throw new Error("Gemini returned an empty response");
  }

  const result = JSON.parse(response.text);

  return validateWorkloads(result);
};
