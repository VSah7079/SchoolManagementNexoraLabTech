import mongoose from "mongoose";

const leaveRequestSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    applicantType: { type: String, enum: ["TEACHER", "STUDENT"], default: "TEACHER" },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
    applicantName: { type: String },
    teacherName: { type: String },
    studentName: { type: String },
    admissionNo: { type: String },
    classSection: { type: String },
    department: { type: String },
    leaveType: { type: String, default: "Casual Leave" },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    durationDays: { type: Number, default: 1 },
    reason: { type: String, required: true },
    attachmentName: { type: String },
    contactPhone: { type: String },
    status: { type: String, enum: ["PENDING", "APPROVED", "REJECTED"], default: "PENDING" },
    remarks: { type: String },
    approvedBy: { type: String },
    approvedOn: { type: Date }
}, { timestamps: true });

export const LeaveRequest = mongoose.model("LeaveRequest", leaveRequestSchema);

