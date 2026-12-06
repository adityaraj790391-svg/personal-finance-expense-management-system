import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  preferredCurrency: { type: String, enum: ["INR", "USD", "EUR", "GBP", "AED", "CAD", "AUD", "SGD", "JPY"], default: "INR" }
}, { timestamps: true });

userSchema.set("toJSON", {
  transform(_doc, ret) {
    delete ret.password;
    delete ret.__v;
    return ret;
  }
});

export default mongoose.model("User", userSchema);
