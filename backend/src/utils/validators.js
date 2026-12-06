import ApiError from "./ApiError.js";

export function requireText(value, label, maxLength = 100) {
  if (typeof value !== "string" || !value.trim()) {
    throw new ApiError(400, `${label} is required`);
  }
  if (value.trim().length > maxLength) {
    throw new ApiError(400, `${label} must be ${maxLength} characters or fewer`);
  }
  return value.trim();
}

export function requireAmount(value, label = "Amount") {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000000000) {
    throw new ApiError(400, `${label} must be a number greater than zero`);
  }
  return amount;
}

export function parseDate(value, label = "Date") {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) throw new ApiError(400, `${label} is invalid`);
  return date;
}

export function requireEnum(value, allowed, label) {
  if (!allowed.includes(value)) {
    throw new ApiError(400, `${label} must be one of: ${allowed.join(", ")}`);
  }
  return value;
}

export function requireMonth(value) {
  const month = value || new Date().toISOString().slice(0, 7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new ApiError(400, "Month must use YYYY-MM format");
  }
  return month;
}
