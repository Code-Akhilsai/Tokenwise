import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import reportRoutes from "../routes/reportRoutes.js";
import leadRoutes from "../routes/leadRoutes.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cors());
app.use(cookieParser());

const PORT = process.env.PORT;

app.use("/api/reports", reportRoutes);
app.use("/api/leads", leadRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
