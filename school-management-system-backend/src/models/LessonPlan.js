import mongoose from "mongoose";

const lessonPlanSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher", required: true },
    subject: { type: String, required: true },
    className: { type: String, required: true },
    chapterName: { type: String, required: true },
    status: { type: String, enum: ["PLANNED", "IN_PROGRESS", "COMPLETED", "DELAYED"], default: "PLANNED" },
    progressPercentage: { type: Number, default: 0 }
}, { timestamps: true });

export const LessonPlan = mongoose.model("LessonPlan", lessonPlanSchema);
