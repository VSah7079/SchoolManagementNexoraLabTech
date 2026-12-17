import mongoose from "mongoose";

const sectionSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: "Class" },
    className: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true }, // e.g. "A", "B", "Sci-A"
    classTeacher: { type: String, default: "", trim: true },
    roomNumber: { type: String, default: "", trim: true },
    capacity: { type: Number, default: 45 },
    status: { type: String, enum: ["active", "inactive"], default: "active" }
}, { timestamps: true });

// Compound index to guarantee uniqueness of section name per class in a school
sectionSchema.index({ schoolId: 1, className: 1, name: 1 }, { unique: true });

export const Section = mongoose.model("Section", sectionSchema);
