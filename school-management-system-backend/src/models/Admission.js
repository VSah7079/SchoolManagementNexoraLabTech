import mongoose from "mongoose";

const admissionSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    applicationNumber: { type: String, required: true },
    studentName: { type: String, required: true },
    parentName: { type: String, required: true },
    phone: { type: String, required: true },
    interestedClass: { type: String, required: true },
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
