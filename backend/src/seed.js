import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Transaction from "./models/Transaction.js";
import Budget from "./models/Budget.js";

const email = (process.env.DEMO_EMAIL || "demo@spendwise.local").toLowerCase();
const password = process.env.DEMO_PASSWORD || "SpendWiseDemo123!";

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required");
  await mongoose.connect(process.env.MONGODB_URI);
  let user = await User.findOne({ email });
  if (!user) user = await User.create({ name: "SpendWise Demo", email, password: await bcrypt.hash(password, 12) });
  const exists = await Transaction.exists({ userId: user._id });
  if (!exists) {
    const now = new Date();
    const samples = [
      ["income", 65000, "INR", "Salary", "Monthly salary", 2],
      ["expense", 1250, "INR", "Food & Dining", "Dinner with friends", 1],
      ["expense", 180, "USD", "Subscriptions", "Design software subscription", 5],
      ["expense", 2450, "INR", "Transport", "Fuel and cab rides", 7],
      ["income", 8500, "INR", "Freelance", "Website project", 9],
      ["expense", 3200, "INR", "Shopping", "Home essentials", 12]
    ];
    const { convertToINR } = await import("./services/currencyService.js");
    const docs = [];
    for (const [type, amount, currency, category, description, day] of samples) {
      const conversion = await convertToINR(amount, currency);
      docs.push({ userId: user._id, type, amount, currency, baseCurrency: "INR", ...conversion, category, description, date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - day), paymentMethod: "other" });
    }
    await Transaction.insertMany(docs);
    await Budget.create([{ userId: user._id, category: "Food & Dining", limitAmount: 8000, month: `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}` }, { userId: user._id, category: "Transport", limitAmount: 5000, month: `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}` }]);
  }
  console.log(`Seed complete. Demo email: ${email}. Demo password: ${password}`);
  await mongoose.disconnect();
}

seed().catch(async (error) => { console.error(error); await mongoose.disconnect(); process.exit(1); });
