import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    title: { type: String, required: true },
    category: { type: String, enum: ["SALARY", "UTILITY", "MAINTENANCE", "TRANSPORT", "STATIONERY", "OTHER"], required: true },
    amount: { type: Number, required: true },
    date: { type: Date, required: true, default: Date.now },
    description: { type: String, default: "" }
}, { timestamps: true });

export const Expense = mongoose.model("Expense", expenseSchema);
