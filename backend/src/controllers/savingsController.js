import SavingsGoal from "../models/SavingsGoal.js";
import ApiError from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAmount, requireText, parseDate } from "../utils/validators.js";

export const listGoals = asyncHandler(async (req, res) => {
  const goals = await SavingsGoal.find({ userId: req.user._id, archived: false }).sort({ createdAt: -1 });
  res.json({ success: true, goals });
});

export const createGoal = asyncHandler(async (req, res) => {
  const goal = await SavingsGoal.create({
    userId: req.user._id,
    name: requireText(req.body.name, "Goal name", 100),
    targetAmount: requireAmount(req.body.targetAmount, "Target amount"),
    currentAmount: req.body.currentAmount === undefined ? 0 : Math.max(0, Number(req.body.currentAmount) || 0),
    deadline: req.body.deadline ? parseDate(req.body.deadline, "Deadline") : null,
    color: req.body.color || "emerald"
  });
  res.status(201).json({ success: true, goal });
});

export const updateGoal = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.name !== undefined) updates.name = requireText(req.body.name, "Goal name", 100);
  if (req.body.targetAmount !== undefined) updates.targetAmount = requireAmount(req.body.targetAmount, "Target amount");
  if (req.body.deadline !== undefined) updates.deadline = req.body.deadline ? parseDate(req.body.deadline, "Deadline") : null;
  if (req.body.color !== undefined) updates.color = requireText(req.body.color, "Color", 30);
  const goal = await SavingsGoal.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id }, updates,
    { new: true, runValidators: true }
  );
  if (!goal) throw new ApiError(404, "Savings goal not found");
  res.json({ success: true, goal });
});

export const contributeToGoal = asyncHandler(async (req, res) => {
  const amount = requireAmount(req.body.amount, "Contribution");
  const goal = await SavingsGoal.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id, archived: false },
    { $inc: { currentAmount: amount } },
    { new: true, runValidators: true }
  );
  if (!goal) throw new ApiError(404, "Savings goal not found");
  res.json({ success: true, goal });
});

export const deleteGoal = asyncHandler(async (req, res) => {
  const goal = await SavingsGoal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!goal) throw new ApiError(404, "Savings goal not found");
  res.json({ success: true, message: "Savings goal deleted" });
});
