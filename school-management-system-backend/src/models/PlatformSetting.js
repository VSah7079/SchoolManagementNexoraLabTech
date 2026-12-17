import mongoose from "mongoose";

const platformSettingSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true, default: "GLOBAL_CONFIG" },
    platformName: { type: String, default: "Nexora Lab Technologies" },
    supportEmail: { type: String, default: "nexoralabtechnologies@gmail.com" },
    supportPhone: { type: String, default: "+91 70798 84369" },
    websiteUrl: { type: String, default: "https://nexoralabtechnologies.com" },
    maintenanceMode: { type: Boolean, default: false },
    maintenanceMessage: { type: String, default: "Platform maintenance in progress. We will be back shortly." },
    broadcastAnnouncement: {
        active: { type: Boolean, default: false },
        title: { type: String, default: "" },
        message: { type: String, default: "" },
        type: { type: String, enum: ["INFO", "WARNING", "ALERT"], default: "INFO" },
        updatedAt: { type: Date, default: Date.now }
    },
    paymentGateway: {
        provider: { type: String, enum: ["RAZORPAY", "STRIPE", "MANUAL"], default: "RAZORPAY" },
        testMode: { type: Boolean, default: true },
        keyId: { type: String, default: "rzp_test_mock_12345" },
        keySecret: { type: String, default: "" },
        upiId: { type: String, default: "" },
        bankDetails: { type: String, default: "" }
    }
}, { timestamps: true });

export const PlatformSetting = mongoose.model("PlatformSetting", platformSettingSchema);
