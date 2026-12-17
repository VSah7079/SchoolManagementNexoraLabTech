import mongoose from "mongoose";

const studyMaterialSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
    subject: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    fileType: { type: String, enum: ["PDF", "PPT", "VIDEO", "LINK"], required: true },
    url: { type: String, required: true },
    fileName: { type: String, trim: true, default: "" },
    fileSize: { type: Number },
    className: { type: String, trim: true, default: "" },
    section: { type: String, trim: true, default: "" },
    status: { type: String, enum: ["PUBLISHED", "ARCHIVED"], default: "PUBLISHED" }
}, { timestamps: true });

studyMaterialSchema.index({ schoolId: 1, subject: 1, createdAt: -1 });

export const StudyMaterial = mongoose.model("StudyMaterial", studyMaterialSchema);
