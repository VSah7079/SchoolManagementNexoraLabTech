import mongoose from "mongoose";

const examSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    name: { type: String, required: true },
    type: { type: String, enum: ["UNIT_TEST", "MONTHLY_TEST", "MID_TERM", "MIDTERM", "TERM_1", "TERM_2", "TERM_3", "FINAL", "ANNUAL", "OTHER"], required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: { type: String, enum: ["UPCOMING", "ONGOING", "COMPLETED"], default: "UPCOMING" }
}, { timestamps: true });

export const Exam = mongoose.model("Exam", examSchema);
