import mongoose from "mongoose";
import { SUPPORTED_CURRENCIES } from "../constants/currencies.js";

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  type: { type: String, enum: ["income", "expense"], required: true },
  amount: { type: Number, required: true, min: 0.01 },
  currency: { type: String, enum: SUPPORTED_CURRENCIES, default: "INR" },
  baseCurrency: { type: String, default: "INR", enum: ["INR"] },
  baseAmount: { type: Number, min: 0 },
  exchangeRateToBase: { type: Number, min: 0, default: 1 },
  category: { type: String, required: true, trim: true, maxlength: 50 },
  description: { type: String, trim: true, maxlength: 180, default: "" },
  date: { type: Date, required: true, default: Date.now },
  paymentMethod: { type: String, enum: ["cash", "upi", "card", "bank", "other"], default: "other" },
  recurring: { type: Boolean, default: false }
}, { timestamps: true });

transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, type: 1, category: 1 });
export default mongoose.model("Transaction", transactionSchema);
