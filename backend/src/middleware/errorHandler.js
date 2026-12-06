export function notFound(_req, res) {
  res.status(404).json({ success: false, message: "API route not found" });
}

export function errorHandler(error, _req, res, _next) {
  let status = error.statusCode || 500;
  let message = error.message || "Something went wrong";

  if (error.code === 11000) {
    status = 409;
    message = "A record with these details already exists";
  }
  if (error.name === "ValidationError") {
    status = 400;
    message = Object.values(error.errors).map((item) => item.message).join(". ");
  }
  if (error.name === "CastError") {
    status = 400;
    message = "Invalid record ID";
  }

  if (process.env.NODE_ENV !== "production") console.error(error);
  res.status(status).json({ success: false, message });
}
