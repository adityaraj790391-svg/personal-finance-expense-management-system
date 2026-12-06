import Transaction from "../models/Transaction.js";
import RecurringTransaction from "../models/RecurringTransaction.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireMonth } from "../utils/validators.js";
import { nextDate, processDueRecurringTransactions } from "../services/recurringService.js";

export const getCalendarEvents = asyncHandler(async (req, res) => {
  const month = requireMonth(req.query.month);
  const [year, monthNumber] = month.split("-").map(Number);
  const start = new Date(year, monthNumber - 1, 1);
  const end = new Date(year, monthNumber, 1);
  await processDueRecurringTransactions(req.user._id);
  const [transactions, rules] = await Promise.all([
    Transaction.find({ userId: req.user._id, date: { $gte: start, $lt: end } }).sort({ date: 1 }),
    RecurringTransaction.find({ userId: req.user._id, active: true, nextRunAt: { $lt: end } })
  ]);

  const events = transactions.map((item) => ({
    id: String(item._id), kind: "transaction", date: item.date, title: item.description || item.category,
    type: item.type, amount: item.amount, currency: item.currency || "INR", baseAmount: item.baseAmount ?? item.amount,
    category: item.category, paymentMethod: item.paymentMethod
  }));

  for (const rule of rules) {
    let occurrence = new Date(rule.nextRunAt);
    let guard = 0;
    while (occurrence < end && guard < 100) {
      if (occurrence >= start) {
        events.push({
          id: `${rule._id}-${occurrence.toISOString()}`, ruleId: String(rule._id), kind: "scheduled",
          date: new Date(occurrence), title: rule.title, type: rule.type, amount: rule.amount,
          currency: rule.currency || "INR", baseAmount: rule.baseAmount ?? rule.amount,
          category: rule.category, frequency: rule.frequency
        });
      }
      occurrence = nextDate(occurrence, rule.frequency);
      guard += 1;
    }
  }

  events.sort((a, b) => new Date(a.date) - new Date(b.date));
  res.json({ success: true, month, events });
});
