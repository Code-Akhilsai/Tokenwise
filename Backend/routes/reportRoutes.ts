import { Router } from "express";
import { supabase } from "../db/supabase.js";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const {
      workload_data,
      current_monthly_spend,
      optimized_monthly_spend,
      monthly_savings,
      annual_savings,
    } = req.body;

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
