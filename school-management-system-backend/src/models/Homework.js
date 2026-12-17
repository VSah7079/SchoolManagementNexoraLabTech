import mongoose from "mongoose";

const homeworkSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
    subject: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    className: { type: String, required: true, trim: true },
    section: { type: String, trim: true, default: "" },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ["PUBLISHED", "ARCHIVED"], default: "PUBLISHED" }
}, { timestamps: true });

homeworkSchema.index({ schoolId: 1, className: 1, section: 1, dueDate: 1 });

export const Homework = mongoose.model("Homework", homeworkSchema);
