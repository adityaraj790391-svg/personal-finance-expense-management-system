import mongoose from "mongoose";

const recurringTransactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  type: { type: String, enum: ["income", "expense"], required: true },
  amount: { type: Number, required: true, min: 0.01 },
  currency: { type: String, required: true, uppercase: true, default: "INR", maxlength: 3 },
  exchangeRateToINR: { type: Number, required: true, min: 0.0000001, default: 1 },
  amountINR: { type: Number, required: true, min: 0.01 },
  category: { type: String, required: true, trim: true, maxlength: 50 },
  description: { type: String, trim: true, maxlength: 180, default: "" },
  frequency: { type: String, enum: ["daily", "weekly", "monthly", "yearly"], required: true },
  startDate: { type: Date, required: true },
  nextRunAt: { type: Date, required: true },
  active: { type: Boolean, default: true },
  lastGeneratedAt: { type: Date, default: null }
}, { timestamps: true });

export default mongoose.model("RecurringTransaction", recurringTransactionSchema);
