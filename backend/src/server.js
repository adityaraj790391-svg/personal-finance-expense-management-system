import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  try {
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing from backend/.env");
    await connectDB();
    app.listen(PORT, () => console.log(`SpendWise API listening on port ${PORT}`));
  } catch (error) {
    console.error("Unable to start SpendWise API:", error.message);
    process.exit(1);
  }
}

start();
