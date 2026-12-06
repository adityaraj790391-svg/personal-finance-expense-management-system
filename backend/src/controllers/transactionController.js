import Transaction from "../models/Transaction.js";
import ApiError from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAmount, requireEnum, requireText, parseDate } from "../utils/validators.js";
import { getRateToINR, resolveRate } from "../utils/currency.js";

const TYPES = ["income", "expense"];
const METHODS = ["cash", "upi", "card", "bank", "other"];

async function moneyFields(body, fallback = {}) {
  const currency = body.currency ?? fallback.currency ?? "INR";
  let rateInput = body.exchangeRateToINR ?? fallback.exchangeRateToINR;
  if (String(currency).toUpperCase() !== "INR" && (rateInput === undefined || rateInput === null || rateInput === "")) {
    rateInput = (await getRateToINR(currency)).rate;
  }
  const resolved = resolveRate(currency, rateInput);
  const amount = body.amount !== undefined ? requireAmount(body.amount) : requireAmount(fallback.amount);
  return { amount, currency: resolved.currency, exchangeRateToINR: resolved.rate, amountINR: Number((amount * resolved.rate).toFixed(2)) };
}

export const listTransactions = asyncHandler(async (req, res) => {
  const filter = { userId: req.user._id };
  if (req.query.type) filter.type = requireEnum(req.query.type, TYPES, "Type");
  if (req.query.category) filter.category = req.query.category;
  if (req.query.currency) filter.currency = String(req.query.currency).toUpperCase();
  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = parseDate(req.query.from, "From date");
    if (req.query.to) { const to = parseDate(req.query.to, "To date"); to.setHours(23, 59, 59, 999); filter.date.$lte = to; }
  }
  if (req.query.search) {
    const search = String(req.query.search).slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [{ description: { $regex: search, $options: "i" } }, { category: { $regex: search, $options: "i" } }];
  }
  const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);
  const transactions = await Transaction.find(filter).sort({ date: -1, createdAt: -1 }).limit(limit);
  res.json({ success: true, count: transactions.length, transactions });
});

export const createTransaction = asyncHandler(async (req, res) => {
  const type = requireEnum(req.body.type, TYPES, "Type");
  const money = await moneyFields(req.body);
  const transaction = await Transaction.create({
    userId: req.user._id, type, ...money,
    category: requireText(req.body.category, "Category", 50),
    description: req.body.description ? requireText(req.body.description, "Description", 180) : "",
    date: parseDate(req.body.date),
    paymentMethod: requireEnum(req.body.paymentMethod || "other", METHODS, "Payment method")
  });
  res.status(201).json({ success: true, transaction });
});

export const updateTransaction = asyncHandler(async (req, res) => {
  const current = await Transaction.findOne({ _id: req.params.id, userId: req.user._id });
  if (!current) throw new ApiError(404, "Transaction not found");
  const updates = {};
  if (req.body.type !== undefined) updates.type = requireEnum(req.body.type, TYPES, "Type");
  if (req.body.amount !== undefined || req.body.currency !== undefined || req.body.exchangeRateToINR !== undefined) {
    Object.assign(updates, await moneyFields(req.body, current.toObject()));
  }
  if (req.body.category !== undefined) updates.category = requireText(req.body.category, "Category", 50);
  if (req.body.description !== undefined) updates.description = req.body.description ? requireText(req.body.description, "Description", 180) : "";
  if (req.body.date !== undefined) updates.date = parseDate(req.body.date);
  if (req.body.paymentMethod !== undefined) updates.paymentMethod = requireEnum(req.body.paymentMethod, METHODS, "Payment method");
  Object.assign(current, updates);
  await current.save();
  res.json({ success: true, transaction: current });
});

export const deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!transaction) throw new ApiError(404, "Transaction not found");
  res.json({ success: true, message: "Transaction deleted" });
});
