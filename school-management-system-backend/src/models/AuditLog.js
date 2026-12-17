import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    actorName: { type: String, required: true },
    actorRole: { type: String, required: true },
    actionEvent: { type: String, required: true },
    ipAddress: { type: String, required: true }
}, { timestamps: true });

export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
