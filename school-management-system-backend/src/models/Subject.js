import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: "Class", required: false },
    className: { type: String, required: true, trim: true }, // e.g. "Class 10" or "All Classes"
    name: { type: String, required: true, trim: true }, // e.g. "Mathematics"
    code: { type: String, required: true, trim: true }, // e.g. "MATH-10"
    type: { type: String, enum: ["THEORY", "PRACTICAL", "BOTH"], default: "THEORY" },
    maxMarks: { type: Number, default: 100 },
    passingMarks: { type: Number, default: 33 },
    status: { type: String, enum: ["active", "inactive"], default: "active" }
}, { timestamps: true });

export const Subject = mongoose.model("Subject", subjectSchema);
