import mongoose from "mongoose";

const assignmentSubmissionSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Assignment", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    fileUrl: { type: String, required: true },
    fileName: { type: String, required: true },
    status: { type: String, enum: ["SUBMITTED", "GRADED"], default: "SUBMITTED" },
    marksObtained: { type: Number },
    feedback: { type: String, trim: true, default: "" },
    submittedAt: { type: Date, default: Date.now },
    gradedAt: { type: Date }
}, { timestamps: true });

assignmentSubmissionSchema.index({ assignmentId: 1, studentId: 1 }, { unique: true });

export const AssignmentSubmission = mongoose.model("AssignmentSubmission", assignmentSubmissionSchema);
