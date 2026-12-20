import { Router } from "express";
import { supabase } from "../db/supabase.js";

const router = Router();

const VALID_PROVIDERS = [
  "OpenAI",
  "Anthropic",
  "Google",
  "Mistral",
  "DeepSeek",
  "Groq",
] as const;

const VALID_PROVIDERS_LOWER = new Set(
  VALID_PROVIDERS.map((provider) => provider.toLowerCase()),
);

const VALID_TASK_TYPES = [
  "chat",
  "classification/extraction",
  "summarisation",
  "code generation",
  "RAG/Q&A",
  "agentic/multi-step",
];

const VALID_QUALITY_REQUIREMENTS = [
  "must stay frontier",
  "good enough is fine",
  "cheapest that works",
];

interface ReportPayload {
  workload_data: unknown[];
  current_monthly_spend: number;
  optimized_monthly_spend: number;
  monthly_savings: number;
  annual_savings: number;
}

export function validateReportPayload(body: unknown):
  | { ok: true; data: ReportPayload }
  | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request body" };
  }

  const {
    workload_data,
    current_monthly_spend,
    optimized_monthly_spend,
    monthly_savings,
    annual_savings,
  } = body as Record<string, unknown>;

  if (!Array.isArray(workload_data) || workload_data.length === 0) {
    return { ok: false, error: "At least one workload is required" };
  }

  const numericFields = [
    current_monthly_spend,
    optimized_monthly_spend,
    monthly_savings,
    annual_savings,
  ];

  if (
    numericFields.some(
      (value) =>
        typeof value !== "number" || !Number.isFinite(value) || value < 0,
    )
  ) {
    return {
      ok: false,
      error: "Spend and savings values must be valid non-negative numbers",
    };
  }

  const validWorkloads = workload_data.every((item) => {
    if (!item || typeof item !== "object") return false;
    const workload = item as Record<string, unknown>;
    return (
      typeof workload.provider === "string" &&
      VALID_PROVIDERS_LOWER.has(workload.provider.trim().toLowerCase()) &&
      typeof workload.model === "string" &&
      workload.model.trim().length > 0 &&
      typeof workload.requests_per_month === "number" &&
      Number.isFinite(workload.requests_per_month) &&
      workload.requests_per_month >= 0 &&
      typeof workload.avg_input_tokens === "number" &&
      Number.isFinite(workload.avg_input_tokens) &&
      workload.avg_input_tokens >= 0 &&
      typeof workload.avg_output_tokens === "number" &&
      Number.isFinite(workload.avg_output_tokens) &&
      workload.avg_output_tokens >= 0 &&
      typeof workload.task_type === "string" &&
      VALID_TASK_TYPES.includes(workload.task_type) &&
      typeof workload.quality_requirement === "string" &&
      VALID_QUALITY_REQUIREMENTS.includes(workload.quality_requirement) &&
      typeof workload.repeated_prefix_share === "number" &&
      workload.repeated_prefix_share >= 0 &&
      workload.repeated_prefix_share <= 100 &&
      typeof workload.batch_eligible_share === "number" &&
      workload.batch_eligible_share >= 0 &&
      workload.batch_eligible_share <= 100
    );
  });

  if (!validWorkloads) {
    return { ok: false, error: "Invalid workload data" };
  }

  return {
    ok: true,
    data: {
      workload_data,
      current_monthly_spend: current_monthly_spend as number,
      optimized_monthly_spend: optimized_monthly_spend as number,
      monthly_savings: monthly_savings as number,
      annual_savings: annual_savings as number,
    },
  };
}

export function validateShareId(shareId: unknown): shareId is string {
  return typeof shareId === "string" && shareId.trim().length > 0;
}

// POST route
router.post("/", async (req, res) => {
  try {
    const validation = validateReportPayload(req.body);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }

    const { data, error } = await supabase
      .from("reports")
      .insert(validation.data)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(201).json({
      message: "Report saved successfully",
      report: data,
    });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

// PUT route - update an existing report snapshot in DB
router.put("/:shareId", async (req, res) => {
  try {
    const { shareId } = req.params;
    if (!shareId || typeof shareId !== "string") {
      return res.status(400).json({ error: "Valid share ID is required" });
    }

    const validation = validateReportPayload(req.body);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }

    const { data, error } = await supabase
      .from("reports")
      .update(validation.data)
      .eq("share_id", shareId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    if (!data) {
      return res.status(404).json({ error: "Report not found" });
    }

    return res.status(200).json({
      message: "Report updated successfully",
      report: data,
    });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET route
router.get("/:shareId", async (req, res) => {
  try {
    const { shareId } = req.params;

    const { data, error } = await supabase
      .from("reports")
      .select(
        "share_id, workload_data, current_monthly_spend, optimized_monthly_spend, monthly_savings, annual_savings, created_at",
      )
      .eq("share_id", shareId)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: "Report not found" });
    }

    return res.status(200).json({ report: data });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE route - delete only the current session's report, scoped to its share_id
router.delete("/:shareId", async (req, res) => {
  try {
    const { shareId } = req.params;
    if (!validateShareId(shareId)) {
      return res.status(400).json({ error: "Valid share ID is required" });
    }

    const { data, error } = await supabase
      .from("reports")
      .delete()
      .eq("share_id", shareId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    if (!data) {
      return res.status(404).json({ error: "Report not found" });
    }

    return res.status(200).json({
      message: "Report deleted successfully",
      report: data,
    });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
