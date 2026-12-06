import RecurringTransaction from "../models/RecurringTransaction.js";
import ApiError from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAmount, requireEnum, requireText, parseDate } from "../utils/validators.js";
import { processDueRecurringTransactions } from "../services/recurringService.js";
import { convertToINR } from "../services/currencyService.js";
import { SUPPORTED_CURRENCIES } from "../constants/currencies.js";
const TYPES = ["income", "expense"];
const FREQUENCIES = ["daily", "weekly", "monthly", "yearly"];

export const listRecurring = asyncHandler(async (req, res) => {
  await processDueRecurringTransactions(req.user._id);
  const recurring = await RecurringTransaction.find({ userId: req.user._id }).sort({ nextRunAt: 1 });
  res.json({ success: true, recurring });
});

export const createRecurring = asyncHandler(async (req, res) => {
  const startDate = parseDate(req.body.startDate, "Start date");
  const amount = requireAmount(req.body.amount);
  const currency = requireEnum(req.body.currency || "INR", SUPPORTED_CURRENCIES, "Currency");
  const conversion = await convertToINR(amount, currency);
  const recurring = await RecurringTransaction.create({
    userId: req.user._id, title: requireText(req.body.title, "Title", 100),
    type: requireEnum(req.body.type, TYPES, "Type"), amount, currency,
    baseCurrency: "INR", baseAmount: conversion.baseAmount, exchangeRateToBase: conversion.exchangeRateToBase,
    category: requireText(req.body.category, "Category", 50),
    description: req.body.description ? requireText(req.body.description, "Description", 180) : "",
    frequency: requireEnum(req.body.frequency, FREQUENCIES, "Frequency"), startDate, nextRunAt: startDate,
    active: req.body.active !== false
  });
  await processDueRecurringTransactions(req.user._id);
  res.status(201).json({ success: true, recurring });
});

export const updateRecurring = asyncHandler(async (req, res) => {
  const recurring = await RecurringTransaction.findOne({ _id: req.params.id, userId: req.user._id });
  if (!recurring) throw new ApiError(404, "Recurring transaction not found");
  const conversionChanged = req.body.amount !== undefined || req.body.currency !== undefined || recurring.baseAmount === undefined;
  if (req.body.title !== undefined) recurring.title = requireText(req.body.title, "Title", 100);
  if (req.body.type !== undefined) recurring.type = requireEnum(req.body.type, TYPES, "Type");
  if (req.body.amount !== undefined) recurring.amount = requireAmount(req.body.amount);
  if (req.body.currency !== undefined) recurring.currency = requireEnum(req.body.currency, SUPPORTED_CURRENCIES, "Currency");
  if (req.body.category !== undefined) recurring.category = requireText(req.body.category, "Category", 50);
  if (req.body.description !== undefined) recurring.description = req.body.description ? requireText(req.body.description, "Description", 180) : "";
  if (req.body.frequency !== undefined) recurring.frequency = requireEnum(req.body.frequency, FREQUENCIES, "Frequency");
  if (req.body.startDate !== undefined) { recurring.startDate = parseDate(req.body.startDate, "Start date"); recurring.nextRunAt = recurring.startDate; }
  if (req.body.active !== undefined) recurring.active = Boolean(req.body.active);
  if (conversionChanged) {
    const conversion = await convertToINR(recurring.amount, recurring.currency || "INR");
    recurring.baseCurrency = "INR"; recurring.baseAmount = conversion.baseAmount; recurring.exchangeRateToBase = conversion.exchangeRateToBase;
  }
  await recurring.save();
  res.json({ success: true, recurring });
});

export const deleteRecurring = asyncHandler(async (req, res) => {
  const recurring = await RecurringTransaction.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!recurring) throw new ApiError(404, "Recurring transaction not found");
  res.json({ success: true, message: "Recurring rule deleted" });
});
