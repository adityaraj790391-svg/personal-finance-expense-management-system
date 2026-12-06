import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const protect = asyncHandler(async (req, _res, next) => {
  const cookieName = process.env.COOKIE_NAME || "spendwise_token";
  const bearer = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : null;
  const token = req.cookies?.[cookieName] || bearer;

  if (!token) throw new ApiError(401, "Please log in to continue");

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, "Your session is invalid or has expired. Please log in again");
  }

  const user = await User.findById(decoded.userId);
  if (!user) throw new ApiError(401, "Account not found");
  req.user = user;
  next();
});
