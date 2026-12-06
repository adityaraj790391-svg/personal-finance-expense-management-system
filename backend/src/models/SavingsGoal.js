import mongoose from "mongoose";

const savingsGoalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  targetAmount: { type: Number, required: true, min: 0.01 },
  currentAmount: { type: Number, default: 0, min: 0 },
  deadline: { type: Date, default: null },
  color: { type: String, default: "emerald" },
  archived: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model("SavingsGoal", savingsGoalSchema);
