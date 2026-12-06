import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireText } from "../utils/validators.js";
import { authCookieOptions, clearAuthCookieOptions } from "../utils/cookies.js";
import { SUPPORTED_CURRENCIES } from "../constants/currencies.js";

function createToken(userId) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured");
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

function sendAuth(res, user, status = 200) {
  const token = createToken(user._id.toString());
  res.cookie(process.env.COOKIE_NAME || "spendwise_token", token, authCookieOptions());
  res.status(status).json({ success: true, user: user.toJSON(), token });
}

export const register = asyncHandler(async (req, res) => {
  const name = requireText(req.body.name, "Name", 80);
  const email = requireText(req.body.email, "Email", 120).toLowerCase();
  const password = req.body.password;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, "Enter a valid email address");
  if (typeof password !== "string" || password.length < 8) throw new ApiError(400, "Password must contain at least 8 characters");
  if (password.length > 100) throw new ApiError(400, "Password is too long");

  if (await User.findOne({ email })) throw new ApiError(409, "An account with this email already exists");
  const hashed = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, password: hashed });
  sendAuth(res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  const email = requireText(req.body.email, "Email", 120).toLowerCase();
  const password = req.body.password;
  if (typeof password !== "string" || !password) throw new ApiError(400, "Password is required");

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError(401, "Invalid email or password");
  }
  sendAuth(res, user);
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toJSON() });
});

export const updatePreferences = asyncHandler(async (req, res) => {
  const preferredCurrency = req.body.preferredCurrency;
  if (!SUPPORTED_CURRENCIES.includes(preferredCurrency)) {
    throw new ApiError(400, `Currency must be one of: ${SUPPORTED_CURRENCIES.join(", ")}`);
  }
  req.user.preferredCurrency = preferredCurrency;
  await req.user.save();
  res.json({ success: true, user: req.user.toJSON() });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(process.env.COOKIE_NAME || "spendwise_token", clearAuthCookieOptions());
  res.json({ success: true, message: "Logged out successfully" });
});
