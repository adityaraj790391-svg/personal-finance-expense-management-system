import RecurringTransaction from "../models/RecurringTransaction.js";
import ApiError from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAmount, requireEnum, requireText, parseDate } from "../utils/validators.js";
import { processDueRecurringTransactions } from "../services/recurringService.js";
import { getRateToINR, resolveRate } from "../utils/currency.js";

const TYPES = ["income", "expense"];
const FREQUENCIES = ["daily", "weekly", "monthly", "yearly"];

async function moneyFields(body, fallback = {}) {
  const currency = body.currency ?? fallback.currency ?? "INR";
  let rateInput = body.exchangeRateToINR ?? fallback.exchangeRateToINR;
  if (String(currency).toUpperCase() !== "INR" && (rateInput === undefined || rateInput === null || rateInput === "")) rateInput = (await getRateToINR(currency)).rate;
  const resolved = resolveRate(currency, rateInput);
  const amount = body.amount !== undefined ? requireAmount(body.amount) : requireAmount(fallback.amount);
  return { amount, currency: resolved.currency, exchangeRateToINR: resolved.rate, amountINR: Number((amount * resolved.rate).toFixed(2)) };
}

export const listRecurring = asyncHandler(async (req, res) => {
  await processDueRecurringTransactions(req.user._id);
  const recurring = await RecurringTransaction.find({ userId: req.user._id }).sort({ nextRunAt: 1 });
  res.json({ success: true, recurring });
});

export const createRecurring = asyncHandler(async (req, res) => {
  const startDate = parseDate(req.body.startDate, "Start date");
  const money = await moneyFields(req.body);
  const recurring = await RecurringTransaction.create({
    userId: req.user._id, title: requireText(req.body.title, "Title", 100),
    type: requireEnum(req.body.type, TYPES, "Type"), ...money,
    category: requireText(req.body.category, "Category", 50),
    description: req.body.description ? requireText(req.body.description, "Description", 180) : "",
    frequency: requireEnum(req.body.frequency, FREQUENCIES, "Frequency"),
    startDate, nextRunAt: startDate, active: req.body.active !== false
  });
  await processDueRecurringTransactions(req.user._id);
  res.status(201).json({ success: true, recurring });
});

export const updateRecurring = asyncHandler(async (req, res) => {
  const recurring = await RecurringTransaction.findOne({ _id: req.params.id, userId: req.user._id });
  if (!recurring) throw new ApiError(404, "Recurring transaction not found");
  const updates = {};
  if (req.body.title !== undefined) updates.title = requireText(req.body.title, "Title", 100);
  if (req.body.type !== undefined) updates.type = requireEnum(req.body.type, TYPES, "Type");
  if (req.body.amount !== undefined || req.body.currency !== undefined || req.body.exchangeRateToINR !== undefined) Object.assign(updates, await moneyFields(req.body, recurring.toObject()));
  if (req.body.category !== undefined) updates.category = requireText(req.body.category, "Category", 50);
  if (req.body.description !== undefined) updates.description = req.body.description ? requireText(req.body.description, "Description", 180) : "";
  if (req.body.frequency !== undefined) updates.frequency = requireEnum(req.body.frequency, FREQUENCIES, "Frequency");
  if (req.body.startDate !== undefined) { updates.startDate = parseDate(req.body.startDate, "Start date"); updates.nextRunAt = updates.startDate; }
  if (req.body.active !== undefined) updates.active = Boolean(req.body.active);
  Object.assign(recurring, updates); await recurring.save();
  res.json({ success: true, recurring });
});

export const deleteRecurring = asyncHandler(async (req, res) => {
  const recurring = await RecurringTransaction.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!recurring) throw new ApiError(404, "Recurring transaction not found");
  res.json({ success: true, message: "Recurring rule deleted" });
});
