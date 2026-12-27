import mongoose from "mongoose";

const admissionSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    applicationNumber: { type: String, required: true },
    studentName: { type: String, required: true, trim: true },
    gender: { type: String, enum: ["MALE", "FEMALE", "OTHER"], default: "OTHER" },
    dateOfBirth: { type: Date, default: null },
    bloodGroup: { type: String, trim: true, default: "" },
    category: { type: String, trim: true, default: "" },
    aadharNumber: { type: String, trim: true, default: "" },
    previousSchool: { type: String, trim: true, default: "" },
    interestedClass: { type: String, required: true, trim: true },

    // Guardian & family details
    parentName: { type: String, required: true, trim: true },
    motherName: { type: String, trim: true, default: "" },
    guardianName: { type: String, trim: true, default: "" },
    guardianRelation: { type: String, trim: true, default: "Father" },
    guardianOccupation: { type: String, trim: true, default: "" },
    guardianAadharNumber: { type: String, trim: true, default: "" },
    phone: { type: String, required: true, trim: true },
    alternatePhone: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, lowercase: true, default: "" },
    address: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "" },
    state: { type: String, trim: true, default: "" },
    pinCode: { type: String, trim: true, default: "" },

    // Uploaded documents & photo URLs
    studentPhotoUrl: { type: String, trim: true, default: "" },
    studentAadharUrl: { type: String, trim: true, default: "" },
    guardianAadharUrl: { type: String, trim: true, default: "" },
    birthCertificateUrl: { type: String, trim: true, default: "" },
    transferCertificateUrl: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, default: "" },

    status: {
        type: String,
        enum: ["ENQUIRY", "APPLICATION", "VERIFIED", "APPROVED", "CONFIRMED", "REJECTED"],
        default: "ENQUIRY"
    },
    testScore: { type: Number, default: null },
    interviewStatus: { type: String, enum: ["PENDING", "PASSED", "FAILED"], default: "PENDING" }
}, { timestamps: true });

admissionSchema.index({ schoolId: 1, applicationNumber: 1 }, { unique: true });

export const Admission = mongoose.model("Admission", admissionSchema);
