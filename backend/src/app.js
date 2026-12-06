import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { protect } from "./middleware/auth.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import recurringRoutes from "./routes/recurringRoutes.js";
import savingsRoutes from "./routes/savingsRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import calendarRoutes from "./routes/calendarRoutes.js";
import currencyRoutes from "./routes/currencyRoutes.js";

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map((item) => item.trim()).filter(Boolean);

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS"));
  },
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

app.get("/api/health", (_req, res) => res.json({ success: true, message: "SpendWise API is running" }));
app.use("/api/auth", authRoutes);
app.use("/api/transactions", protect, transactionRoutes);
app.use("/api/budgets", protect, budgetRoutes);
app.use("/api/recurring", protect, recurringRoutes);
app.use("/api/savings-goals", protect, savingsRoutes);
app.use("/api/dashboard", protect, dashboardRoutes);
app.use("/api/reports", protect, reportRoutes);
app.use("/api/calendar", protect, calendarRoutes);
app.use("/api/currency", protect, currencyRoutes);

app.use(notFound);
app.use(errorHandler);
export default app;
