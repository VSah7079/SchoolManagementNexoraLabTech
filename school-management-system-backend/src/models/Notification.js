import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    recipientRole: { type: String, default: "ALL" },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { 
        type: String, 
        enum: ["LEAVE_REQUEST", "LOW_ATTENDANCE", "FEE_OVERDUE", "FEE_PAID", "SECURITY_AUDIT", "ACADEMICS", "SYSTEM_UPGRADE", "ANNOUNCEMENT", "GENERAL"], 
        default: "GENERAL" 
    },
    priority: { type: String, enum: ["HIGH", "MEDIUM", "INFO"], default: "INFO" },
    link: { type: String, default: "" },
    read: { type: Boolean, default: false }
}, { timestamps: true });

export const Notification = mongoose.model("Notification", notificationSchema);
