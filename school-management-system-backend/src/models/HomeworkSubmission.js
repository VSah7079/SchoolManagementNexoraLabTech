import mongoose from "mongoose";

const homeworkSubmissionSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    homeworkId: { type: mongoose.Schema.Types.ObjectId, ref: "Homework", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    fileUrl: { type: String, required: true },
    fileName: { type: String, required: true },
    notes: { type: String, trim: true, default: "" },
    status: { type: String, enum: ["SUBMITTED", "GRADED"], default: "SUBMITTED" },
    score: { type: String, default: "" },
    feedback: { type: String, default: "" },
    submittedAt: { type: Date, default: Date.now },
    gradedAt: { type: Date }
}, { timestamps: true });

homeworkSubmissionSchema.index({ homeworkId: 1, studentId: 1 }, { unique: true });

export const HomeworkSubmission = mongoose.model("HomeworkSubmission", homeworkSubmissionSchema);
