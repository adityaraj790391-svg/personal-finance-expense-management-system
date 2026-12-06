import Transaction from "../models/Transaction.js";
import ApiError from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAmount, requireEnum, requireText, parseDate } from "../utils/validators.js";
import { convertToINR } from "../services/currencyService.js";
import { SUPPORTED_CURRENCIES } from "../constants/currencies.js";

const TYPES = ["income", "expense"];
const METHODS = ["cash", "upi", "card", "bank", "other"];

export const listTransactions = asyncHandler(async (req, res) => {
  const filter = { userId: req.user._id };
  if (req.query.type) filter.type = requireEnum(req.query.type, TYPES, "Type");
  if (req.query.category) filter.category = req.query.category;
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
  const amount = requireAmount(req.body.amount);
  const currency = requireEnum(req.body.currency || "INR", SUPPORTED_CURRENCIES, "Currency");
  const conversion = await convertToINR(amount, currency);
  const paymentMethod = req.body.paymentMethod || "other";
  const transaction = await Transaction.create({
    userId: req.user._id, type, amount, currency, baseCurrency: "INR",
    baseAmount: conversion.baseAmount, exchangeRateToBase: conversion.exchangeRateToBase,
    category: requireText(req.body.category, "Category", 50),
    description: req.body.description ? requireText(req.body.description, "Description", 180) : "",
    date: parseDate(req.body.date), paymentMethod: requireEnum(paymentMethod, METHODS, "Payment method")
  });
  res.status(201).json({ success: true, transaction });
});

export const updateTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.user._id });
  if (!transaction) throw new ApiError(404, "Transaction not found");
  if (req.body.type !== undefined) transaction.type = requireEnum(req.body.type, TYPES, "Type");
  if (req.body.amount !== undefined) transaction.amount = requireAmount(req.body.amount);
  if (req.body.currency !== undefined) transaction.currency = requireEnum(req.body.currency, SUPPORTED_CURRENCIES, "Currency");
  if (req.body.category !== undefined) transaction.category = requireText(req.body.category, "Category", 50);
  if (req.body.description !== undefined) transaction.description = req.body.description ? requireText(req.body.description, "Description", 180) : "";
  if (req.body.date !== undefined) transaction.date = parseDate(req.body.date);
  if (req.body.paymentMethod !== undefined) transaction.paymentMethod = requireEnum(req.body.paymentMethod, METHODS, "Payment method");
  if (req.body.amount !== undefined || req.body.currency !== undefined || transaction.baseAmount === undefined) {
    const conversion = await convertToINR(transaction.amount, transaction.currency || "INR");
    transaction.baseCurrency = "INR";
    transaction.baseAmount = conversion.baseAmount;
    transaction.exchangeRateToBase = conversion.exchangeRateToBase;
  }
  await transaction.save();
  res.json({ success: true, transaction });
});

export const deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!transaction) throw new ApiError(404, "Transaction not found");
  res.json({ success: true, message: "Transaction deleted" });
});
