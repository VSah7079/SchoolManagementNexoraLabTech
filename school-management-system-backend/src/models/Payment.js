import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    feeId: { type: mongoose.Schema.Types.ObjectId, ref: "Fee", required: true },
    receiptNumber: { type: String, required: true },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, enum: ["CASH", "CARD", "UPI", "BANK_TRANSFER", "NETBANKING", "ONLINE"], required: true },
    transactionId: { type: String, default: "" },
    razorpayOrderId: { type: String, default: "" },
    razorpayPaymentId: {
        type: String,
        set: (v) => (typeof v === "string" && v.trim() === "" ? undefined : v)
    },
    paymentDate: { type: Date, required: true, default: Date.now }
}, { timestamps: true });

paymentSchema.index({ schoolId: 1, receiptNumber: 1 }, { unique: true });
paymentSchema.index({ razorpayPaymentId: 1 }, { unique: true, sparse: true });

export const Payment = mongoose.model("Payment", paymentSchema);
