import mongoose from "mongoose";

const academicYearSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    name: { type: String, required: true }, // e.g. "2026-27"
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: { type: String, enum: ["ACTIVE", "UPCOMING", "COMPLETED"], default: "UPCOMING" }
}, { timestamps: true });

export const AcademicYear = mongoose.model("AcademicYear", academicYearSchema);
