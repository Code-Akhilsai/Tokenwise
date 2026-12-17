import { Router } from "express";
import { extractWorkloads } from "../services/geminiService.js";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const { description } = req.body;

    if (
      !description ||
      typeof description !== "string" ||
      description.trim().length < 10
    ) {
      return res.status(400).json({
        error:
          "Please provide a workload description of at least 10 characters",
      });
    }

    if (description.length > 5000) {
      return res.status(400).json({
        error: "Description is too long. Maximum 5000 characters.",
      });
    }

    const result = await extractWorkloads(description);

    return res.status(200).json({
      message: "Workloads extracted successfully",
      ...result,
    });
  } catch (error) {
    console.error("Intake error:", error);

    return res.status(500).json({
      error: "Failed to extract workloads. Please try manual entry.",
    });
  }
});

export default router;
