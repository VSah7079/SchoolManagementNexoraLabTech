import mongoose from "mongoose";

const classSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    name: { type: String, required: true, trim: true }, // e.g. "Class 10", "Nursery"
    code: { type: String, required: true, trim: true }, // e.g. "10", "NUR"
    wing: { 
        type: String, 
        enum: ["Pre-Primary", "Primary", "Middle", "Secondary", "Senior Secondary"],
        default: "Primary" 
    },
    sections: { type: [String], default: ["A", "B"] },
    displayOrder: { type: Number, default: 1 },
    status: { type: String, enum: ["active", "inactive"], default: "active" }
}, { timestamps: true });

// Compound index to ensure unique class code per school
classSchema.index({ schoolId: 1, code: 1 }, { unique: true });

export const Class = mongoose.model("Class", classSchema);
