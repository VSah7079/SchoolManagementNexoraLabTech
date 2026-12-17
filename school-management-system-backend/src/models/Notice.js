import mongoose from "mongoose";

const noticeSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    noticeNo: { type: String },
    title: { type: String, required: true },
    content: { type: String, required: true },
    audience: { type: String, enum: ["ALL", "TEACHERS", "STUDENTS", "PARENTS", "all", "teachers", "students", "parents"], default: "ALL" },
    category: { type: String, default: "Academic" },
    priority: { type: String, default: "INFO" },
    publishDate: { type: Date, required: true, default: Date.now },
    validUntil: { type: Date },
    publishedBy: { type: String, default: "Director's Office" },
    status: { type: String, enum: ["active", "archived"], default: "active" },
    pinned: { type: Boolean, default: false }
}, { timestamps: true });

export const Notice = mongoose.model("Notice", noticeSchema);
