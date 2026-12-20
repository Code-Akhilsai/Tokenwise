import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import reportRoutes from "../routes/reportRoutes.js";
import leadRoutes from "../routes/leadRoutes.js";
import {
  apiLimiter,
  dashboardLimiter,
  leadLimiter,
} from "../middlewares/rateLimiter.js";
import intakeRoutes from "../routes/intakeRoutes.js";
import analysisRoutes from "../routes/analysisRoutes.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cors());
app.use(cookieParser());

const PORT = process.env.PORT;

//Routes

app.post("/health", (req, res) => {
  return res.status(200).json({ message: "Ok" });
});

app.use("/api/reports", dashboardLimiter, reportRoutes);
app.use("/api/leads", leadLimiter, leadRoutes);
app.use("/api/intake", apiLimiter, intakeRoutes);
app.use("/api", dashboardLimiter, analysisRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
