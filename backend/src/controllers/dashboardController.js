import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";
import SavingsGoal from "../models/SavingsGoal.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { processDueRecurringTransactions } from "../services/recurringService.js";

export const getDashboardSummary = asyncHandler(async (req, res) => {
  await processDueRecurringTransactions(req.user._id);
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [lifetime, monthly, recentTransactions, trendRows, categoryRows, budgets, goals] = await Promise.all([
    Transaction.aggregate([
      { $match: { userId: req.user._id } },
      { $group: { _id: "$type", total: { $sum: { $ifNull: ["$baseAmount", "$amount"] } } } }
    ]),
    Transaction.aggregate([
      { $match: { userId: req.user._id, date: { $gte: monthStart, $lt: nextMonth } } },
      { $group: { _id: "$type", total: { $sum: { $ifNull: ["$baseAmount", "$amount"] } } } }
    ]),
    Transaction.find({ userId: req.user._id }).sort({ date: -1, createdAt: -1 }).limit(6),
    Transaction.aggregate([
      { $match: { userId: req.user._id, date: { $gte: sixMonthsAgo, $lt: nextMonth } } },
      { $group: { _id: { year: { $year: "$date" }, month: { $month: "$date" }, type: "$type" }, total: { $sum: { $ifNull: ["$baseAmount", "$amount"] } } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]),
    Transaction.aggregate([
      { $match: { userId: req.user._id, type: "expense", date: { $gte: monthStart, $lt: nextMonth } } },
      { $group: { _id: "$category", total: { $sum: { $ifNull: ["$baseAmount", "$amount"] } } } },
      { $sort: { total: -1 } }
    ]),
    Budget.find({ userId: req.user._id, month: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}` }),
    SavingsGoal.find({ userId: req.user._id, archived: false })
  ]);

  const getTotal = (rows, type) => rows.find((row) => row._id === type)?.total || 0;
  const trendMap = new Map(trendRows.map((row) => [`${row._id.year}-${row._id.month}-${row._id.type}`, row.total]));
  const monthlyTrend = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    monthlyTrend.push({
      month: date.toLocaleString("en-IN", { month: "short" }),
      income: trendMap.get(`${year}-${month}-income`) || 0,
      expense: trendMap.get(`${year}-${month}-expense`) || 0
    });
  }

  const spentByCategory = new Map(categoryRows.map((row) => [row._id, row.total]));
  const budgetAlerts = budgets.map((budget) => {
    const spent = spentByCategory.get(budget.category) || 0;
    const percentage = (spent / budget.limitAmount) * 100;
    return { category: budget.category, limitAmount: budget.limitAmount, spent, percentage,
      status: percentage >= 100 ? "exceeded" : percentage >= 80 ? "warning" : "normal" };
  }).filter((item) => item.status !== "normal");

  res.json({
    success: true,
    summary: {
      totalIncome: getTotal(lifetime, "income"),
      totalExpense: getTotal(lifetime, "expense"),
      totalBalance: getTotal(lifetime, "income") - getTotal(lifetime, "expense"),
      monthlyIncome: getTotal(monthly, "income"),
      monthlyExpense: getTotal(monthly, "expense"),
      monthlyTrend,
      categoryBreakdown: categoryRows.map((row) => ({ category: row._id, amount: row.total })),
      recentTransactions,
      budgetAlerts,
      savingsProgress: goals.reduce((sum, goal) => sum + Math.min(goal.currentAmount, goal.targetAmount), 0),
      savingsTarget: goals.reduce((sum, goal) => sum + goal.targetAmount, 0)
    }
  });
});
