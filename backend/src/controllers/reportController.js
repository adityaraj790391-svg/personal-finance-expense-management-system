import Transaction from "../models/Transaction.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getReportOverview = asyncHandler(async (req, res) => {
  const requestedMonths = Number(req.query.months) || 6;
  const months = Math.min(Math.max(requestedMonths, 1), 24);
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const [monthlyRows, categoryRows] = await Promise.all([
    Transaction.aggregate([
      { $match: { userId: req.user._id, date: { $gte: start, $lt: end } } },
      { $group: { _id: { year: { $year: "$date" }, month: { $month: "$date" }, type: "$type" }, total: { $sum: { $ifNull: ["$baseAmount", "$amount"] } } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]),
    Transaction.aggregate([
      { $match: { userId: req.user._id, type: "expense", date: { $gte: start, $lt: end } } },
      { $group: { _id: "$category", total: { $sum: { $ifNull: ["$baseAmount", "$amount"] } } } },
      { $sort: { total: -1 } }
    ])
  ]);

  const map = new Map(monthlyRows.map((row) => [`${row._id.year}-${row._id.month}-${row._id.type}`, row.total]));
  const monthly = [];
  for (let offset = months - 1; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    monthly.push({
      month: date.toLocaleString("en-IN", { month: "short", year: "2-digit" }),
      income: map.get(`${year}-${month}-income`) || 0,
      expense: map.get(`${year}-${month}-expense`) || 0
    });
  }

  res.json({ success: true, report: {
    monthly,
    categories: categoryRows.map((row) => ({ category: row._id, amount: row.total })),
    totals: {
      income: monthly.reduce((sum, row) => sum + row.income, 0),
      expense: monthly.reduce((sum, row) => sum + row.expense, 0)
    }
  } });
});
