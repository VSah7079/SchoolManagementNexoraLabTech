import mongoose from "mongoose";

const subscriptionInvoiceSchema = new mongoose.Schema({
    invoiceNumber: { type: String, required: true, unique: true, uppercase: true },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    schoolName: { type: String, required: true },
    plan: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    billingCycle: { type: String, enum: ["MONTHLY", "YEARLY", "QUARTERLY", "CUSTOM"], default: "MONTHLY" },
    periodMonths: { type: Number, default: 12 },
    status: {
        type: String,
        enum: ["PAID", "PENDING", "PENDING_APPROVAL", "REJECTED", "FAILED", "CANCELLED"],
        default: "PAID"
    },
    paymentMethod: { type: String, enum: ["ONLINE", "CARD", "UPI", "BANK_TRANSFER", "CASH", "CHEQUE", "OFFLINE", "RAZORPAY"], default: "UPI" },
    transactionId: { type: String, default: "" },
    periodStart: { type: Date, required: true },
    periodEnd: { type: Date, required: true },
    notes: { type: String, default: "" },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },
    rejectionReason: { type: String, default: "" }
}, { timestamps: true });

export const SubscriptionInvoice = mongoose.model("SubscriptionInvoice", subscriptionInvoiceSchema);
