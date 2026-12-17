import mongoose from "mongoose";

const teacherSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    employeeId: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    department: { type: String, required: true },
    subjects: [{ type: String }],
    phone: { type: String, required: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    designation: { type: String, trim: true, default: "" },
    wing: { type: String, trim: true, default: "" },
    qualification: { type: String, trim: true, default: "" },
    joiningDate: { type: Date },
    assignedClasses: [{
        className: { type: String, trim: true, required: true },
        section: { type: String, trim: true, default: "" },
        subject: { type: String, trim: true, default: "" }
    }],
    status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" },
    performanceRating: { type: Number, default: 5 }
}, { timestamps: true });

teacherSchema.index({ schoolId: 1, employeeId: 1 }, { unique: true });

export const Teacher = mongoose.model("Teacher", teacherSchema);
