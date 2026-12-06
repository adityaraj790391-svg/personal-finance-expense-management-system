import RecurringTransaction from "../models/RecurringTransaction.js";
import Transaction from "../models/Transaction.js";

function nextDate(date, frequency) {
  const next = new Date(date);
  if (frequency === "daily") next.setDate(next.getDate() + 1);
  if (frequency === "weekly") next.setDate(next.getDate() + 7);
  if (frequency === "monthly") {
    const day = next.getDate();
    next.setDate(1);
    next.setMonth(next.getMonth() + 1);
    const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
    next.setDate(Math.min(day, lastDay));
  }
  if (frequency === "yearly") next.setFullYear(next.getFullYear() + 1);
  return next;
}

// Due rules are processed when the owner visits the dashboard or recurring page.
// An atomic nextRunAt update prevents two simultaneous requests from claiming the same occurrence.
export async function processDueRecurringTransactions(userId) {
  const now = new Date();
  const dueRules = await RecurringTransaction.find({ userId, active: true, nextRunAt: { $lte: now } });

  for (const rule of dueRules) {
    const originalNextRun = new Date(rule.nextRunAt);
    const occurrences = [];
    let cursor = originalNextRun;
    while (cursor <= now && occurrences.length < 120) {
      occurrences.push(new Date(cursor));
      cursor = nextDate(cursor, rule.frequency);
    }

    if (!occurrences.length) continue;
    const claim = await RecurringTransaction.updateOne(
      { _id: rule._id, userId, active: true, nextRunAt: originalNextRun },
      { $set: { nextRunAt: cursor, lastGeneratedAt: occurrences[occurrences.length - 1] } }
    );
    if (claim.modifiedCount !== 1) continue;

    await Transaction.insertMany(occurrences.map((date) => ({
      userId: rule.userId,
      type: rule.type,
      amount: rule.amount,
      currency: rule.currency || "INR",
      baseCurrency: "INR",
      baseAmount: rule.baseAmount ?? rule.amount,
      exchangeRateToBase: rule.exchangeRateToBase ?? 1,
      category: rule.category,
      description: rule.description || rule.title,
      date,
      paymentMethod: "other",
      recurring: true
    })));
  }
}

export { nextDate };
