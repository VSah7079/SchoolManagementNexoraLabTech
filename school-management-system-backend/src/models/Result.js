import mongoose from "mongoose";

const resultSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    examId: { type: mongoose.Schema.Types.ObjectId, ref: "Exam", required: true },
    subject: { type: String, required: true },
    marksObtained: { type: Number, required: true },
    maximumMarks: { type: Number, required: true, default: 100 },
    passingMarks: { type: Number, required: true, default: 33 }
}, { timestamps: true });

export const Result = mongoose.model("Result", resultSchema);
