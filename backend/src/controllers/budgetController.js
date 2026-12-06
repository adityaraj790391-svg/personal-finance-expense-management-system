import Budget from "../models/Budget.js";
import Transaction from "../models/Transaction.js";
import ApiError from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAmount, requireMonth, requireText } from "../utils/validators.js";

export const listBudgets = asyncHandler(async (req, res) => {
  const month = requireMonth(req.query.month);
  const budgets = await Budget.find({ userId: req.user._id, month }).sort({ category: 1 });
  const start = new Date(`${month}-01T00:00:00.000Z`);
  const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
  const spentRows = await Transaction.aggregate([
    { $match: { userId: req.user._id, type: "expense", date: { $gte: start, $lt: end } } },
    { $group: { _id: "$category", spent: { $sum: { $ifNull: ["$baseAmount", "$amount"] } } } }
  ]);
  const spentMap = new Map(spentRows.map((row) => [row._id, row.spent]));
  const result = budgets.map((budget) => {
    const spent = spentMap.get(budget.category) || 0;
    const percentage = budget.limitAmount ? (spent / budget.limitAmount) * 100 : 0;
    return { ...budget.toJSON(), spent, percentage, alert: percentage >= 100 ? "exceeded" : percentage >= 80 ? "warning" : "normal" };
  });
  res.json({ success: true, budgets: result });
});

export const createBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.create({
    userId: req.user._id,
    category: requireText(req.body.category, "Category", 50),
    limitAmount: requireAmount(req.body.limitAmount, "Budget limit"),
    month: requireMonth(req.body.month)
  });
  res.status(201).json({ success: true, budget });
});

export const updateBudget = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.category !== undefined) updates.category = requireText(req.body.category, "Category", 50);
  if (req.body.limitAmount !== undefined) updates.limitAmount = requireAmount(req.body.limitAmount, "Budget limit");
  if (req.body.month !== undefined) updates.month = requireMonth(req.body.month);
  const budget = await Budget.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id }, updates,
    { new: true, runValidators: true }
  );
  if (!budget) throw new ApiError(404, "Budget not found");
  res.json({ success: true, budget });
});

export const deleteBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!budget) throw new ApiError(404, "Budget not found");
  res.json({ success: true, message: "Budget deleted" });
});
