import mongoose from "mongoose";

const planSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: "" },
    priceMonthly: { type: Number, required: true, default: 0 },
    priceYearly: { type: Number, required: true, default: 0 },
    currency: { type: String, default: "INR" },
    maxStudents: { type: Number, default: 500 }, // 0 or -1 could mean unlimited
    maxTeachers: { type: Number, default: 50 },
    maxStorageGB: { type: Number, default: 10 },
    features: {
        type: [String],
        default: [
            "Student & Staff Management",
            "Attendance Tracking",
            "Exams & Report Cards",
            "Fee Management & Receipts",
            "Notice Board & Announcements"
        ]
    },
    isPopular: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

export const Plan = mongoose.model("Plan", planSchema);
