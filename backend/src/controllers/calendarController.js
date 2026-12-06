import Transaction from "../models/Transaction.js";
import RecurringTransaction from "../models/RecurringTransaction.js";
import ApiError from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { nextDate, processDueRecurringTransactions } from "../services/recurringService.js";

export const getCalendarEvents = asyncHandler(async (req, res) => {
  await processDueRecurringTransactions(req.user._id);
  const month = String(req.query.month || new Date().toISOString().slice(0, 7));
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new ApiError(400, "Month must use YYYY-MM format");
  const [year, monthNumber] = month.split("-").map(Number);
  const start = new Date(year, monthNumber - 1, 1);
  const end = new Date(year, monthNumber, 1);
  const [transactions, rules] = await Promise.all([
    Transaction.find({ userId: req.user._id, date: { $gte: start, $lt: end } }).sort({ date: 1 }),
    RecurringTransaction.find({ userId: req.user._id, active: true, nextRunAt: { $lt: end } })
  ]);
  const events = transactions.map((item) => ({
    id: String(item._id), kind: "transaction", date: item.date,
    type: item.type, label: item.description || item.category,
    category: item.category, amount: item.amount, currency: item.currency || "INR",
    amountINR: item.amountINR ?? item.amount, recurring: Boolean(item.recurring)
  }));
  for (const rule of rules) {
    let cursor = new Date(rule.nextRunAt);
    let guard = 0;
    while (cursor < end && guard < 62) {
      if (cursor >= start) events.push({
        id: `${rule._id}-${cursor.toISOString()}`, kind: "scheduled",
        date: new Date(cursor), type: rule.type, label: rule.title,
        category: rule.category, amount: rule.amount, currency: rule.currency || "INR",
        amountINR: rule.amountINR ?? rule.amount, recurring: true
      });
      cursor = nextDate(cursor, rule.frequency); guard += 1;
    }
  }
  events.sort((a, b) => new Date(a.date) - new Date(b.date));
  res.json({ success: true, month, events });
});
