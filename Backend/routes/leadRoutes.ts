import { Router } from "express";
import { supabase } from "../db/supabase.js";
import { sendReportEmail } from "../services/emailService.js";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const { share_id, email, company_name, role, monthly_spend_band } =
      req.body;
    if (!share_id || typeof share_id !== "string") {
      return res.status(400).json({
        error: "Valid share ID is required",
      });
    }

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        error: "Email is required",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        error: "Invalid email format",
      });
    }

    if (
      (company_name !== undefined && typeof company_name !== "string") ||
      (role !== undefined && typeof role !== "string") ||
      (monthly_spend_band !== undefined &&
        typeof monthly_spend_band !== "string")
    ) {
      return res.status(400).json({
        error: "Optional fields must be strings",
      });
    }
    if (email.trim().length > 254) {
      return res.status(400).json({
        error: "Email is too long",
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

    await sendReportEmail(email, share_id);

    return res.status(201).json({
      message: "Lead saved successfully",
      lead: data,
    });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
