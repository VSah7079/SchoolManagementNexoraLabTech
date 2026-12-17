import mongoose from "mongoose";

const feeSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    title: { type: String, required: true }, // e.g. "Term 1 Fee", "Transport Fee"
    amount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ["PAID", "PARTIALLY_PAID", "UNPAID"], default: "UNPAID" }
}, { timestamps: true });

export const Fee = mongoose.model("Fee", feeSchema);
