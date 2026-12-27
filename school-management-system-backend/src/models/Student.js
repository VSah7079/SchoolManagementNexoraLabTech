import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    admissionNumber: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    gender: { type: String, enum: ["MALE", "FEMALE", "OTHER"], required: true },
    dateOfBirth: { type: Date, required: true },
    className: { type: String, required: true },
    section: { type: String, required: true },
    fatherName: { type: String, required: true },
    motherName: { type: String, required: true },
    phone: { type: String, required: true },
    alternatePhone: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, lowercase: true, default: "" },
    rollNumber: { type: String, trim: true, default: "" },
    photoUrl: { type: String, trim: true, default: "" },
    aadharNumber: { type: String, trim: true, default: "" },
    aadharDocumentUrl: { type: String, trim: true, default: "" },
    guardianName: { type: String, trim: true, default: "" },
    guardianRelation: { type: String, trim: true, default: "" },
    guardianOccupation: { type: String, trim: true, default: "" },
    guardianAadharNumber: { type: String, trim: true, default: "" },
    guardianAadharUrl: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, default: "" },
    bloodGroup: { type: String, trim: true, default: "" },
    category: { type: String, trim: true, default: "" },
    previousSchool: { type: String, trim: true, default: "" },
    status: { type: String, enum: ["ACTIVE", "INACTIVE", "SUSPENDED"], default: "ACTIVE" },
    attendancePercentage: { type: Number, default: 100 }
}, { timestamps: true });

// Compound uniqueness of admissionNumber per school
studentSchema.index({ schoolId: 1, admissionNumber: 1 }, { unique: true });

export const Student = mongoose.model("Student", studentSchema);
