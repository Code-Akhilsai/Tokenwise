import { Router } from "express";
import { supabase } from "../db/supabase.js";

const router = Router();

//POST route

router.post("/", async (req, res) => {
  try {
    const {
      workload_data,
      current_monthly_spend,
      optimized_monthly_spend,
      monthly_savings,
      annual_savings,
    } = req.body;

    if (!Array.isArray(workload_data) || workload_data.length === 0) {
      return res.status(400).json({
        error: "At least one workload is required",
      });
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
      return res.status(400).json({
        error: "Spend and savings values must be valid non-negative numbers",
      });
    }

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

    const validWorkloads = workload_data.every((workload) => {
      return (
        workload &&
        typeof workload === "object" &&
        typeof workload.provider === "string" &&
        workload.provider.trim().length > 0 &&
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
        validTaskTypes.includes(workload.task_type) &&
        validQualityRequirements.includes(workload.quality_requirement) &&
        typeof workload.repeated_prefix_share === "number" &&
        workload.repeated_prefix_share >= 0 &&
        workload.repeated_prefix_share <= 100 &&
        typeof workload.batch_eligible_share === "number" &&
        workload.batch_eligible_share >= 0 &&
        workload.batch_eligible_share <= 100
      );
    });

    if (!validWorkloads) {
      return res.status(400).json({
        error: "Invalid workload data",
      });
    }

    const { data, error } = await supabase
      .from("reports")
      .insert({
        workload_data,
        current_monthly_spend,
        optimized_monthly_spend,
        monthly_savings,
        annual_savings,
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(201).json({
      message: "Report saved successfully",
      report: data,
    });
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

//GET Route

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

export default router;
