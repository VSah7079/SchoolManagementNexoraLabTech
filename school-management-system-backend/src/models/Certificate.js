import mongoose from "mongoose";

const certificateSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    certificateNumber: { type: String, trim: true },
    type: {
        type: String,
        enum: ["BONAFIDE", "CHARACTER", "TRANSFER", "FEE_CLEARANCE", "MERIT"],
        required: true
    },
    purpose: { type: String, required: true, trim: true },
    urgent: { type: Boolean, default: false },
    status: {
        type: String,
        enum: ["PENDING", "ISSUED", "REJECTED"],
        default: "PENDING"
    },
    remarks: { type: String, trim: true, default: "" },
    issuedBy: { type: String, trim: true, default: "" },
    issuedAt: { type: Date }
}, { timestamps: true });

certificateSchema.index({ schoolId: 1, status: 1, createdAt: -1 });
certificateSchema.index({ schoolId: 1, certificateNumber: 1 }, { unique: true, sparse: true });

export const Certificate = mongoose.model("Certificate", certificateSchema);
