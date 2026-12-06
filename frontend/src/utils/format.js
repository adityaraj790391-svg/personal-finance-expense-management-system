export function formatCurrency(value = 0, currency = "INR") {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency", currency: currency || "INR", maximumFractionDigits: 2
    }).format(Number(value) || 0);
  } catch {
    return `${currency || "INR"} ${(Number(value) || 0).toLocaleString("en-IN")}`;
  }
}

export function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

export function monthValue(date = new Date()) {
  const year = date.getFullYear(); const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function titleCase(value = "") { return value.charAt(0).toUpperCase() + value.slice(1); }
