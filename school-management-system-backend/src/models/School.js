import mongoose from "mongoose";

const schoolSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true },
    subdomain: { type: String, required: true, unique: true, trim: true, lowercase: true },
    customDomain: { type: String, unique: true, sparse: true },
    logo: { type: String, default: "" },
    email: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    establishedYear: { type: Number },
    principalName: { type: String, default: "" },
    directorName: { type: String, default: "" },
    principalSignatureUrl: { type: String, default: "" },
    directorSignatureUrl: { type: String, default: "" },
    affiliationBoard: { type: String, default: "CBSE (Central Board of Secondary Education)" },
    affiliationNo: { type: String, default: "" },
    accreditation: { type: String, default: "Grade A++" },
    website: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    pinCode: { type: String, default: "" },
    country: { type: String, default: "India" },
    description: { type: String, default: "" },
    status: { type: String, enum: ["PENDING_APPROVAL", "ACTIVE", "INACTIVE", "REJECTED"], default: "ACTIVE" },
    subscriptionPlan: { type: String, default: "FREE", uppercase: true, trim: true },
    requestedPlan: { type: String, default: "FREE", uppercase: true, trim: true },
    requestedBillingCycle: { type: String, enum: ["MONTHLY", "YEARLY"], default: "YEARLY" },
    subscriptionStatus: { type: String, enum: ["PENDING", "TRIAL", "ACTIVE", "PAST_DUE", "CANCELED"], default: "TRIAL" },
    subscriptionExpiresAt: { type: Date, required: true },
    approvedAt: { type: Date },
    rejectionReason: { type: String, default: "" },
    settings: {
        themeColor: { type: String, default: "#3b82f6" }, // Tailwind blue-500
        logoUrl: { type: String, default: "" },
        customName: { type: String }
    }
}, { timestamps: true });

export const School = mongoose.model("School", schoolSchema);
