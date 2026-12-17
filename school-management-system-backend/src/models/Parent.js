import mongoose from "mongoose";

const parentSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    email: { type: String, default: "" },
    occupation: { type: String, default: "" },
    children: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],
    status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" }
}, { timestamps: true });

export const Parent = mongoose.model("Parent", parentSchema);
