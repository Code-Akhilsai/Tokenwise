import { Router } from "express";
import { supabase } from "../db/supabase.js";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const { share_id, email, company_name, role, monthly_spend_band } =
      req.body;

    if (!share_id || !email) {
      return res.status(400).json({
        error: "Share ID and email are required",
      });
    }

    const { data: report, error: reportError } = await supabase
      .from("reports")
      .select("id")
      .eq("share_id", share_id)
      .single();

    if (reportError || !report) {
      return res.status(404).json({ error: "Report not found" });
    }

    const { data, error } = await supabase
      .from("leads")
      .insert({
        report_id: report.id,
        email,
        company_name,
        role,
        monthly_spend_band,
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(201).json({
      message: "Lead saved successfully",
      lead: data,
    });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
