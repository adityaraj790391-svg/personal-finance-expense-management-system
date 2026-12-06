import mongoose from "mongoose";
import { SUPPORTED_CURRENCIES } from "../constants/currencies.js";
const recurringTransactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  type: { type: String, enum: ["income", "expense"], required: true },
  amount: { type: Number, required: true, min: 0.01 },
  currency: { type: String, enum: SUPPORTED_CURRENCIES, default: "INR" },
  baseCurrency: { type: String, enum: ["INR"], default: "INR" },
  baseAmount: { type: Number, min: 0 },
  exchangeRateToBase: { type: Number, min: 0, default: 1 },
  category: { type: String, required: true, trim: true, maxlength: 50 },
  description: { type: String, trim: true, maxlength: 180, default: "" },
  frequency: { type: String, enum: ["daily", "weekly", "monthly", "yearly"], required: true },
  startDate: { type: Date, required: true },
  nextRunAt: { type: Date, required: true },
  active: { type: Boolean, default: true },
  lastGeneratedAt: { type: Date, default: null }
}, { timestamps: true });
export default mongoose.model("RecurringTransaction", recurringTransactionSchema);
