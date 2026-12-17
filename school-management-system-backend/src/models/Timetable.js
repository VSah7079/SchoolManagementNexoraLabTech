import mongoose from "mongoose";

const timetableSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    classId: { type: String, required: true, trim: true },
    className: { type: String, required: true, trim: true },
    section: { type: String, required: true, trim: true },
    classTeacher: { type: String, trim: true, default: "" },
    roomNumber: { type: String, trim: true, default: "" },
    schedule: { type: mongoose.Schema.Types.Mixed, required: true, default: {} },
    status: { type: String, enum: ["PUBLISHED", "ARCHIVED"], default: "PUBLISHED" }
}, { timestamps: true });

timetableSchema.index({ schoolId: 1, classId: 1, section: 1 }, { unique: true });

export const Timetable = mongoose.model("Timetable", timetableSchema);
